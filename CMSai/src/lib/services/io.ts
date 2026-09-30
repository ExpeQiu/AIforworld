import fs from "fs";
import { prisma } from "@/lib/prisma";
import { exportSiteDocuments, rollbackSiteExport } from "@/lib/export-content";
import { importSiteContent } from "@/lib/import-content";
import { getSiteDef, resolveSitePaths } from "@/lib/sites-config";
import { readMarkdownFile, walkMarkdown } from "@/lib/md-io";
import { log } from "@/lib/logger";

export async function exportSite(opts: {
  siteId: string;
  includeDraft: boolean;
  runVerify: boolean;
  actor: string;
  dryRun?: boolean;
  rollback?: boolean;
  version?: string;
}) {
  const def = getSiteDef(opts.siteId);
  if (!def) return { ok: false as const, error: "未知站点", code: "validation" as const };
  const { contentRoot } = resolveSitePaths(def);
  if (!contentRoot) return { ok: false as const, error: `${def.envRoot} 未配置`, code: "export" as const };

  if (opts.rollback) {
    if (opts.dryRun) {
      return { ok: true as const, dryRun: true, rollback: true, version: opts.version || "previous" };
    }
    try {
      const result = await rollbackSiteExport({
        siteId: opts.siteId,
        actor: opts.actor,
        version: opts.version,
      });
      return { ok: true as const, ...result };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { ok: false as const, error: message, code: "export" as const };
    }
  }

  if (opts.dryRun) {
    const docs = await prisma.document.findMany({
      where: {
        siteId: opts.siteId,
        ...(opts.includeDraft ? {} : { status: "PUBLISHED" }),
      },
      select: { slug: true, collection: true, status: true },
    });
    return {
      ok: true as const,
      dryRun: true,
      wouldExport: docs.length,
      slugs: docs.map((d) => d.slug),
      runVerify: opts.runVerify,
    };
  }

  try {
    const result = await exportSiteDocuments({
      siteId: opts.siteId,
      includeDraft: opts.includeDraft,
      runVerify: opts.runVerify,
      actor: opts.actor,
    });
    return { ok: true as const, ...result };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false as const, error: message, code: "export" as const };
  }
}

export async function importSite(opts: {
  siteId: string;
  overwrite: boolean;
  actor: string;
  dryRun?: boolean;
}) {
  const def = getSiteDef(opts.siteId);
  if (!def) return { ok: false as const, error: "未知站点", code: "validation" as const };
  const { contentRoot } = resolveSitePaths(def);
  if (!contentRoot || !fs.existsSync(contentRoot)) {
    return { ok: true as const, imported: 0, skipped: 0, siteId: opts.siteId, dryRun: opts.dryRun };
  }

  if (opts.dryRun) {
    const files = walkMarkdown(contentRoot);
    let wouldImport = 0;
    let wouldSkip = 0;
    for (const full of files) {
      const parsed = readMarkdownFile(contentRoot, full);
      if (!parsed) continue;
      const existing = await prisma.document.findUnique({
        where: {
          siteId_collection_slug: {
            siteId: opts.siteId,
            collection: parsed.collection,
            slug: parsed.slug,
          },
        },
        select: { id: true },
      });
      if (existing && !opts.overwrite) wouldSkip += 1;
      else wouldImport += 1;
    }
    return {
      ok: true as const,
      dryRun: true,
      wouldImport,
      wouldSkip,
      files: files.length,
      siteId: opts.siteId,
    };
  }

  const result = await importSiteContent(opts.siteId, opts.overwrite);
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "import",
      siteId: opts.siteId,
      detail: `imported=${result.imported} skipped=${result.skipped} overwrite=${opts.overwrite}`,
    },
  });
  log("info", "import_action", { ...result, actor: opts.actor });
  return { ok: true as const, ...result };
}
