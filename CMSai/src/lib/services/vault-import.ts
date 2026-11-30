import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { prepareDocumentPayload, upsertDocumentBySlug, type DocumentInput } from "@/lib/services/documents";
import { fileHash } from "@/lib/services/content-check";
import { getSiteDef } from "@/lib/sites-config";
import type { DocumentStatus } from "@/lib/utils";
import { getSiteVaultSpec, loadVaultMap, resolveVaultRoot } from "@/lib/vault-map";

const DEFAULT_DOMAIN: Record<string, string> = {
  "ai-wiki": "fundamentals",
  "autocar-wiki": "adas",
  "fanc-wiki": "allocation",
  "os-wiki": "organization",
};

export type VaultPage = {
  sourcePath: string;
  slug: string;
  title: string;
  body: string;
  frontmatter: Record<string, unknown>;
  hash: string;
};

function kebab(raw: string) {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function safeParse(raw: string) {
  try {
    return matter(raw);
  } catch {
    return null;
  }
}

export { resolveVaultRoot };

export function collectVaultPages(siteId: string, vaultRoot: string): { pages: VaultPage[]; skipped: number } {
  let skipped = 0;
  const pages: VaultPage[] = [];
  const map = loadVaultMap();
  const spec = getSiteVaultSpec(siteId, map);
  if (!spec) return { pages, skipped };
  const ignoreFiles = new Set(map.ignore_files);
  const defaultDomain = DEFAULT_DOMAIN[siteId] || "fundamentals";

  for (const folder of spec.folders) {
    const dirPath = path.join(vaultRoot, folder.vault);
    if (!fs.existsSync(dirPath)) continue;
    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith(".md") || ignoreFiles.has(file)) continue;
      const parsed = safeParse(fs.readFileSync(path.join(dirPath, file), "utf8"));
      if (!parsed) {
        skipped += 1;
        continue;
      }
      const data = parsed.data as Record<string, unknown>;
      if (data.geo_publish !== true) {
        skipped += 1;
        continue;
      }
      if (data.confidence === "low") {
        skipped += 1;
        continue;
      }
      const base = file.replace(/\.md$/, "");
      const slug = String(data.slug || kebab(base));
      const type = String(data.type || folder.default_type);
      const title = String(data.title || base);
      const sourcePath = `${folder.vault}/${file}`;
      const frontmatter = {
        ...data,
        title,
        slug,
        type,
        domain: data.domain || defaultDomain,
        core_takeaway: data.core_takeaway || "",
        last_updated: data.last_updated || data.updated || new Date().toISOString().slice(0, 10),
        geo_publish: true,
        vault_source: sourcePath,
      };
      const body = parsed.content.replace(/^\s+/, "");
      pages.push({
        sourcePath,
        slug,
        title,
        body,
        frontmatter,
        hash: fileHash(`${slug}\n${title}\n${body}`),
      });
    }
  }
  return { pages, skipped };
}

export async function importVault(opts: {
  siteId: string;
  vaultRoot: string;
  actor: string;
  apply: boolean;
  overwrite: boolean;
}) {
  const def = getSiteDef(opts.siteId);
  if (!def || def.kind !== "wiki") {
    return { ok: false as const, error: "Vault 导入仅支持 Wiki 站点", code: "validation" as const };
  }
  if (!getSiteVaultSpec(opts.siteId)) {
    return { ok: false as const, error: `未登记 Vault 映射: ${opts.siteId}`, code: "validation" as const };
  }
  if (!opts.vaultRoot || !fs.existsSync(opts.vaultRoot)) {
    return { ok: false as const, error: `Vault 路径无效: ${opts.vaultRoot || "(未设置)"}`, code: "validation" as const };
  }

  const { pages, skipped } = collectVaultPages(opts.siteId, opts.vaultRoot);
  const existing = await prisma.document.findMany({
    where: { siteId: opts.siteId },
    select: { slug: true, title: true, body: true, status: true },
  });
  const current = new Map(existing.map((d) => [d.slug, d]));
  const added: string[] = [];
  const updated: string[] = [];
  const unchanged: string[] = [];
  const conflicts: string[] = [];
  const invalid: Array<{ slug: string; error: string }> = [];

  for (const page of pages) {
    const input: DocumentInput = {
      slug: page.slug,
      title: page.title,
      body: page.body,
      status: "DRAFT",
      frontmatter: page.frontmatter,
    };
    const prepared = prepareDocumentPayload(opts.siteId, input);
    if (!prepared.ok) {
      invalid.push({ slug: page.slug, error: prepared.error });
      continue;
    }
    const found = current.get(page.slug);
    if (!found) {
      added.push(page.slug);
      continue;
    }
    if (fileHash(`${found.slug}\n${found.title}\n${found.body}`) === page.hash) {
      unchanged.push(page.slug);
      continue;
    }
    if (!opts.overwrite) {
      conflicts.push(page.slug);
      continue;
    }
    updated.push(page.slug);
  }

  const summary = {
    siteId: opts.siteId,
    skipped,
    added: added.length,
    updated: updated.length,
    unchanged: unchanged.length,
    conflicts: conflicts.length,
    invalid: invalid.length,
    slugs: { added, updated, unchanged, conflicts, invalid },
    dryRun: !opts.apply,
  };

  if (invalid.length && opts.apply) {
    return { ok: false as const, error: `有 ${invalid.length} 篇未通过 schema`, code: "validation" as const, ...summary };
  }
  if (conflicts.length && opts.apply) {
    return { ok: false as const, error: `有 ${conflicts.length} 篇与 CMS 已有文档冲突，需 --overwrite`, code: "conflict" as const, ...summary };
  }
  if (!opts.apply) {
    log("info", "vault_import_dry_run", summary);
    return { ok: true as const, ...summary };
  }

  for (const page of pages) {
    if (invalid.some((i) => i.slug === page.slug)) continue;
    if (conflicts.includes(page.slug)) continue;
    if (unchanged.includes(page.slug)) continue;
    const found = current.get(page.slug);
    const result = await upsertDocumentBySlug({
      siteId: opts.siteId,
      actor: opts.actor,
      // 本批全部 slug 作为「已存在的兄弟页」，避免相互引用的新页互相阻塞
      extraSiblings: pages.map((p) => p.slug),
      input: {
        slug: page.slug,
        title: page.title,
        body: page.body,
        // 保留既有发布状态，仅新页落 DRAFT。
        // 若覆盖写入一律置 DRAFT：export(发布模式)只导出 PUBLISHED，会跳过该页，
        // applyManifest 随后把它从 content/ 裁掉 -> 页面凭空消失。
        status: (found?.status as DocumentStatus | undefined) ?? "DRAFT",
        frontmatter: page.frontmatter,
      },
    });
    if (!result.ok) invalid.push({ slug: page.slug, error: result.error });
  }

  const applied = {
    ...summary,
    invalid: invalid.length,
    slugs: { ...summary.slugs, invalid },
    dryRun: false,
  };
  if (invalid.length) {
    log("error", "vault_import_partial_fail", { siteId: opts.siteId, invalid: invalid.length });
    return { ok: false as const, error: `有 ${invalid.length} 篇写入失败`, code: "unknown" as const, ...applied };
  }

  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "vault-import",
      siteId: opts.siteId,
      detail: `added=${added.length} updated=${updated.length} conflicts=${conflicts.length}`,
    },
  });
  log("info", "vault_import_applied", { siteId: opts.siteId, added: added.length, updated: updated.length });
  return { ok: true as const, ...applied };
}
