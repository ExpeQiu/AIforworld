import path from "path";
import { describeSiteSchema } from "@/lib/schema/registry";
import { asRecord, type DocumentStatus } from "@/lib/utils";
import {
  deleteDocumentBySlug,
  listDocuments,
  listVersions,
  resolveDocument,
  restoreVersionBySlug,
  setDocumentStatusBySlug,
  upsertDocumentBySlug,
  validateDocument,
  type DocumentInput,
} from "@/lib/services/documents";
import { exportSite, importSite } from "@/lib/services/io";
import { backupCms, restoreCms } from "@/lib/services/backup";
import { checkAllSites } from "@/lib/services/content-check-run";
import { importVault, resolveVaultRoot } from "@/lib/services/vault-import";
import { approveDocument, listPendingReview, rejectDocument } from "@/lib/services/review";
import { describeAllVaultBindings, describeVaultBinding } from "@/lib/vault-map";
import { describeKnowledgeSpace } from "@/lib/knowledge-space";
import { healthCheck, listSites, requireSite } from "@/lib/services/sites";
import {
  deleteMedia,
  getMedia,
  listMedia,
  publishMediaToCreative,
  uploadMedia,
} from "@/lib/services/media";
import fs from "fs";
import { appendAgentAudit } from "./audit";
import { agentAllowDestructive } from "./auth";
import { appendCliAudit } from "./cli-audit";
import { DEMO_DOC_LIST, DEMO_MEDIA_LIST, DEMO_WIKI_DOC } from "./demo";
import { createAgentJob, runAgentJobInBackground } from "./jobs";
import { parseMarkdownDocument } from "./markdown";
import { findManifestCommand } from "./manifest";
import {
  failResult,
  okResult,
  type AgentDispatchContext,
  type AgentParams,
  type AgentResult,
} from "./types";

function str(params: AgentParams, key: string): string | undefined {
  const v = params[key];
  if (v == null) return undefined;
  return String(v);
}

function bool(params: AgentParams, key: string): boolean {
  const v = params[key];
  if (typeof v === "boolean") return v;
  if (v === "true" || v === 1 || v === "1") return true;
  return false;
}

function parseStatus(raw?: string): DocumentStatus {
  if (!raw) return "DRAFT";
  const upper = raw.toUpperCase();
  if (upper === "PUBLISHED" || upper === "DRAFT") return upper;
  throw new Error("status 只能是 DRAFT 或 PUBLISHED");
}

function guardSite(siteId: string | undefined, command: string): AgentResult | null {
  if (!siteId) return failResult(command, "缺少 site", "validation");
  if (!requireSite(siteId)) return failResult(command, `未知站点 ${siteId}`, "validation");
  return null;
}

function auditWrite(ctx: AgentDispatchContext, event: Record<string, unknown>) {
  const payload = { ...event, actor: ctx.actor, channel: ctx.channel };
  if (ctx.channel === "cli") appendCliAudit(payload);
  else appendAgentAudit(payload);
}

function resolveDocInput(params: AgentParams, status: DocumentStatus, demo: boolean): DocumentInput {
  const markdown = str(params, "markdown") ?? str(params, "body");
  const file = str(params, "file");
  if (markdown) return parseMarkdownDocument(markdown, status, file);
  if (file) {
    if (!fs.existsSync(file)) throw new Error(`文件不存在：${file}`);
    return parseMarkdownDocument(fs.readFileSync(file, "utf8"), status, file);
  }
  if (demo) return { ...DEMO_WIKI_DOC, status };
  throw new Error("需要 markdown/body 或 file");
}

function enforcePolicy(
  command: string,
  ctx: AgentDispatchContext,
  params: AgentParams
): AgentResult | null {
  const meta = findManifestCommand(command);
  if (!meta) return failResult(command, `未知命令 ${command}`, "validation");

  const remote = ctx.channel === "http" || ctx.channel === "mcp";
  if (remote && (meta.local_only || command === "vault-import")) {
    return failResult(
      command,
      "该命令仅本机 CLI 可用（依赖本地路径）",
      "forbidden"
    );
  }

  const safe = meta.agent_safe;
  const humanRequired = Boolean(meta.human_required) || safe === false;
  const confirm = ctx.channel === "cli" ? true : Boolean(ctx.confirm ?? params.confirm);

  if (humanRequired && remote) {
    const allow = ctx.allowDestructive ?? agentAllowDestructive();
    if (!allow || !confirm) {
      return failResult(
        command,
        meta.reason || "破坏性命令默认禁止；需在该 Wiki 的 MCP 配置中放行，且 confirm=true",
        "forbidden"
      );
    }
  }

  if (safe === "write_with_confirm" && remote && !confirm) {
    return failResult(command, "写操作需要 confirm: true", "validation");
  }

  return null;
}

async function runExport(
  command: string,
  params: AgentParams,
  ctx: AgentDispatchContext,
  runVerify: boolean
): Promise<AgentResult> {
  const siteId = str(params, "site");
  const blocked = guardSite(siteId, command);
  if (blocked) return blocked;
  const includeDraft = bool(params, "includeDraft") || bool(params, "include_draft");
  const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
  const rollback = bool(params, "rollback");
  const version = str(params, "version");

  if (ctx.demo && rollback) {
    return okResult(command, { dryRun: true, rollback: true, version: version || "previous" });
  }
  if (ctx.demo) {
    return okResult(command, {
      dryRun: true,
      wouldExport: 1,
      slugs: [DEMO_WIKI_DOC.slug],
      runVerify,
    });
  }

  const result = await exportSite({
    siteId: siteId!,
    includeDraft,
    runVerify,
    actor: ctx.actor,
    dryRun,
    rollback,
    version,
  });
  if (!result.ok) return failResult(command, result.error, result.code === "export" ? "export" : result.code);
  auditWrite(ctx, { command, siteId, dryRun, verify: runVerify });
  return okResult(command, result);
}

async function executeCommand(
  command: string,
  params: AgentParams,
  ctx: AgentDispatchContext
): Promise<AgentResult> {
  switch (command) {
    case "health": {
      const data = await healthCheck(Boolean(ctx.demo));
      return okResult(command, data);
    }
    case "sites-list":
      return okResult(command, listSites());
    case "space-show": {
      try {
        return okResult(command, describeKnowledgeSpace(Boolean(ctx.demo)));
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }
    }
    case "schema-show": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      return okResult(command, describeSiteSchema(siteId!));
    }
    case "docs-list": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) return okResult(command, DEMO_DOC_LIST);
      const rows = await listDocuments({
        siteId: siteId!,
        status: str(params, "status"),
        collection: str(params, "collection"),
        q: str(params, "q"),
      });
      return okResult(command, rows);
    }
    case "docs-get": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      if (ctx.demo) {
        return okResult(command, {
          ...DEMO_WIKI_DOC,
          collection: "concepts",
          frontmatter: DEMO_WIKI_DOC.frontmatter,
        });
      }
      const found = await resolveDocument(siteId!, slug, str(params, "collection"));
      if (!found.ok) return failResult(command, found.error, found.code);
      const doc = found.doc;
      return okResult(command, {
        id: doc.id,
        siteId: doc.siteId,
        slug: doc.slug,
        title: doc.title,
        collection: doc.collection,
        status: doc.status,
        body: doc.body,
        frontmatter: asRecord(doc.frontmatter),
        updatedAt: doc.updatedAt,
        versions: doc.versions,
      });
    }
    case "docs-validate": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      let input: DocumentInput;
      try {
        input = resolveDocInput(params, parseStatus(str(params, "status")), Boolean(ctx.demo));
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }
      const result = await validateDocument({
        siteId: siteId!,
        input,
        skipRelated: Boolean(ctx.demo),
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      return okResult(command, {
        slug: input.slug,
        collection: result.collection,
        frontmatter: result.parsed,
      });
    }
    case "docs-upsert": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) {
        return okResult(command, {
          id: "demo",
          created: true,
          version: 1,
          dryRun: true,
          slug: DEMO_WIKI_DOC.slug,
        });
      }
      let input: DocumentInput;
      try {
        input = resolveDocInput(params, parseStatus(str(params, "status")), false);
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      const result = await upsertDocumentBySlug({
        siteId: siteId!,
        actor: ctx.actor,
        input,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug: input.slug, dryRun, id: result.id });
      return okResult(command, {
        id: result.id,
        created: result.created,
        version: result.version,
        dryRun: result.dryRun,
        slug: input.slug,
      });
    }
    case "docs-publish":
    case "docs-unpublish": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      const status: DocumentStatus = command === "docs-publish" ? "PUBLISHED" : "DRAFT";
      if (ctx.demo) {
        return okResult(command, { count: 1, slug, status, dryRun: true });
      }
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      const result = await setDocumentStatusBySlug({
        siteId: siteId!,
        actor: ctx.actor,
        slug,
        collection: str(params, "collection"),
        status,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug, status, dryRun });
      return okResult(command, { ...result, slug, status });
    }
    case "review-list": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) return okResult(command, { site: siteId, count: 0, docs: [] });
      const limitRaw = str(params, "limit");
      const docs = await listPendingReview({
        siteId: siteId!,
        limit: limitRaw ? Number(limitRaw) : undefined,
      });
      return okResult(command, {
        site: siteId,
        count: docs.length,
        docs: docs.map((doc) => ({
          slug: doc.slug,
          collection: doc.collection,
          title: doc.title,
          status: doc.status,
          reviewStatus: doc.reviewStatus,
          changedSinceReview: doc.changedSinceReview,
          updatedAt: doc.updatedAt,
        })),
      });
    }
    case "review-approve": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      if (ctx.demo) return okResult(command, { slug, reviewStatus: "APPROVED", dryRun: true });
      const result = await approveDocument({
        siteId: siteId!,
        slug,
        collection: str(params, "collection"),
        actor: ctx.actor,
        note: str(params, "note"),
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug });
      return okResult(command, result);
    }
    case "review-reject": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      if (ctx.demo) return okResult(command, { slug, reviewStatus: "REJECTED", dryRun: true });
      const result = await rejectDocument({
        siteId: siteId!,
        slug,
        collection: str(params, "collection"),
        actor: ctx.actor,
        note: str(params, "note"),
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug });
      return okResult(command, result);
    }
    case "docs-delete": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      const force = bool(params, "force");
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      if (ctx.channel === "cli" && !force && !dryRun) {
        return failResult(command, "删除需要 --force", "validation");
      }
      if (ctx.demo) {
        return okResult(command, { count: 1, slugs: [slug], dryRun: true });
      }
      const result = await deleteDocumentBySlug({
        siteId: siteId!,
        actor: ctx.actor,
        slug,
        collection: str(params, "collection"),
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug, dryRun });
      return okResult(command, result);
    }
    case "versions-list": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      if (ctx.demo) {
        return okResult(command, {
          documentId: "demo",
          slug,
          versions: [{ version: 1, title: "Agent Loop", status: "DRAFT" }],
        });
      }
      const result = await listVersions(siteId!, slug, str(params, "collection"));
      if (!result.ok) return failResult(command, result.error, result.code);
      return okResult(command, result);
    }
    case "versions-restore": {
      const siteId = str(params, "site");
      const slug = str(params, "slug");
      const versionRaw = params.version;
      const version = typeof versionRaw === "number" ? versionRaw : Number(versionRaw);
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!slug) return failResult(command, "缺少 slug", "validation");
      if (!Number.isFinite(version) || version < 1) {
        return failResult(command, "version 须为正整数", "validation");
      }
      if (ctx.demo) {
        return okResult(command, { from: version, to: version + 1, dryRun: true });
      }
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      const result = await restoreVersionBySlug({
        siteId: siteId!,
        actor: ctx.actor,
        slug,
        collection: str(params, "collection"),
        version,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, slug, version, dryRun });
      return okResult(command, result);
    }
    case "export-site":
      return runExport(command, params, ctx, false);
    case "export-site-verify":
      return runExport(command, params, ctx, true);
    case "import-site": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) {
        return okResult(command, {
          dryRun: true,
          wouldImport: 0,
          wouldSkip: 0,
          siteId,
        });
      }
      const overwrite = bool(params, "overwrite");
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      const result = await importSite({
        siteId: siteId!,
        overwrite,
        actor: ctx.actor,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, overwrite, dryRun });
      return okResult(command, result);
    }
    case "check": {
      const siteId = str(params, "site");
      if (siteId) {
        const blocked = guardSite(siteId, command);
        if (blocked) return blocked;
      }
      if (ctx.demo) {
        return okResult(command, {
          sites: [{ siteId: siteId || "ai-wiki", issueCount: 0, skipped: ["demo"] }],
          issues: [],
          skipped: ["demo"],
          errorCount: 0,
        });
      }
      try {
        const result = await checkAllSites(siteId);
        if (result.errorCount > 0) {
          return failResult(command, `内容检查失败：${result.errorCount} 个错误`, "validation", result);
        }
        return okResult(command, result);
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "unknown");
      }
    }
    case "vault-map": {
      try {
        const siteId = str(params, "site");
        if (siteId) {
          const blocked = guardSite(siteId, command);
          if (blocked) return blocked;
          const binding = describeVaultBinding(siteId);
          if (!binding) return failResult(command, `未登记 Vault 映射: ${siteId}`, "validation");
          return okResult(command, binding);
        }
        return okResult(command, { sites: describeAllVaultBindings() });
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }
    }
    case "vault-import": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) {
        return okResult(command, {
          siteId,
          skipped: 0,
          added: 1,
          updated: 0,
          unchanged: 0,
          conflicts: 0,
          invalid: 0,
          slugs: {
            added: [DEMO_WIKI_DOC.slug],
            updated: [],
            unchanged: [],
            conflicts: [],
            invalid: [],
          },
          dryRun: !bool(params, "apply"),
        });
      }
      const result = await importVault({
        siteId: siteId!,
        vaultRoot: resolveVaultRoot(siteId!, str(params, "root")),
        actor: ctx.actor,
        apply: bool(params, "apply"),
        overwrite: bool(params, "overwrite"),
      });
      if (!result.ok) return failResult(command, result.error, result.code, result);
      auditWrite(ctx, {
        command,
        siteId,
        apply: bool(params, "apply"),
        overwrite: bool(params, "overwrite"),
        added: result.added,
        updated: result.updated,
      });
      return okResult(command, result);
    }
    case "media-list": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (ctx.demo) return okResult(command, DEMO_MEDIA_LIST);
      const kind = str(params, "kind");
      const limitRaw = params.limit;
      const limit =
        typeof limitRaw === "number"
          ? limitRaw
          : limitRaw != null
            ? Number(limitRaw)
            : undefined;
      const rows = await listMedia({
        siteId: siteId!,
        kind,
        limit: Number.isFinite(limit) ? limit : undefined,
      });
      return okResult(command, rows);
    }
    case "media-get": {
      const siteId = str(params, "site");
      const id = str(params, "id");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!id) return failResult(command, "缺少 id", "validation");
      if (ctx.demo) {
        const item = DEMO_MEDIA_LIST.find((m) => m.id === id) || DEMO_MEDIA_LIST[0];
        return okResult(command, item);
      }
      const found = await getMedia(siteId!, id);
      if (!found.ok) return failResult(command, found.error, found.code);
      return okResult(command, found.item);
    }
    case "media-upload": {
      const siteId = str(params, "site");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      if (ctx.demo) {
        return okResult(command, {
          id: "demo-media-upload",
          url: "/api/public/media/demo-media-upload",
          kind: str(params, "kind") || "cover",
          size: 0,
          dryRun: true,
        });
      }

      const file = str(params, "file");
      const contentBase64 = str(params, "content_base64") || str(params, "contentBase64");
      let filename = str(params, "filename") || "";
      let mime = str(params, "mime") || "";
      let bytes: Buffer;

      try {
        if (file) {
          if (!fs.existsSync(file)) {
            return failResult(command, `文件不存在：${file}`, "validation");
          }
          bytes = fs.readFileSync(file);
          if (!filename) filename = path.basename(file);
        } else if (contentBase64) {
          bytes = Buffer.from(contentBase64, "base64");
          if (!filename) filename = "upload.bin";
        } else {
          return failResult(command, "需要 file 或 content_base64", "validation");
        }
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }

      const result = await uploadMedia({
        siteId: siteId!,
        actor: ctx.actor,
        filename,
        mime,
        kind: str(params, "kind"),
        bytes,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, id: result.id, kind: result.kind, dryRun });
      return okResult(command, result);
    }
    case "media-delete": {
      const siteId = str(params, "site");
      const id = str(params, "id");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!id) return failResult(command, "缺少 id", "validation");
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      if (ctx.demo) return okResult(command, { id, dryRun: true });
      const force = bool(params, "force");
      if (ctx.channel === "cli" && !force && !dryRun) {
        return failResult(command, "删除需 --force", "validation");
      }
      const result = await deleteMedia({
        siteId: siteId!,
        actor: ctx.actor,
        id,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, id, dryRun });
      return okResult(command, result);
    }
    case "media-publish-creative": {
      const siteId = str(params, "site");
      const id = str(params, "id");
      const blocked = guardSite(siteId, command);
      if (blocked) return blocked;
      if (!id) return failResult(command, "缺少 id", "validation");
      const dryRun = bool(params, "dryRun") || bool(params, "dry_run");
      if (ctx.demo) {
        return okResult(command, {
          documentId: "demo-doc",
          slug: "demo-media",
          title: "demo",
          dryRun: true,
        });
      }
      const result = await publishMediaToCreative({
        siteId: siteId!,
        actor: ctx.actor,
        id,
        dryRun,
      });
      if (!result.ok) return failResult(command, result.error, result.code);
      auditWrite(ctx, { command, siteId, id, slug: result.slug, dryRun });
      return okResult(command, result);
    }
    case "backup": {
      if (ctx.demo) {
        return okResult(command, {
          dest: str(params, "out") || "/tmp/cmsai-demo-backup",
          db: false,
          storage: false,
          files: 0,
          dryRun: true,
        });
      }
      try {
        const result = backupCms({
          dest: str(params, "out"),
          spaceRoot: path.resolve(process.cwd(), ".."),
        });
        auditWrite(ctx, { command, dest: result.dest });
        return okResult(command, result);
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "unknown");
      }
    }
    case "restore": {
      const from = str(params, "from");
      if (!from) return failResult(command, "缺少 from", "validation");
      const cmsRoot = process.cwd();
      const spaceRoot = path.resolve(cmsRoot, "..");
      const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
      const target = str(params, "target") || path.join(spaceRoot, "logs", `restore-${stamp}`);
      if (ctx.demo) {
        return okResult(command, { target, db: false, storage: false, dryRun: true });
      }
      try {
        const result = restoreCms({ src: from, target, cmsRoot, spaceRoot });
        auditWrite(ctx, { command, from, target: result.target });
        return okResult(command, result);
      } catch (err) {
        return failResult(command, err instanceof Error ? err.message : String(err), "validation");
      }
    }
    default:
      return failResult(command, `未实现命令 ${command}`, "validation");
  }
}

/**
 * 统一命令分发。CLI / HTTP / MCP 共用。
 * background_only 在 http/mcp 通道入队异步；cli 通道同步执行。
 */
const WIKI_UNSCOPED = new Set(["backup", "restore", "sites-list", "space-show"]);

function enforceWikiScope(
  command: string,
  params: AgentParams,
  ctx: AgentDispatchContext
): AgentResult | null {
  const allowed = ctx.authorizedSiteId;
  if (!allowed) return null;
  if (command === "health" || command === "manifest") return null;
  if (WIKI_UNSCOPED.has(command)) {
    return failResult(command, `Token 仅授权 ${allowed}，不能执行 ${command}`, "forbidden");
  }
  const requested = str(params, "site");
  if (!requested) {
    return failResult(command, `Token 仅授权 ${allowed}，命令必须带 site=${allowed}`, "forbidden");
  }
  if (requested !== allowed) {
    return failResult(command, `Token 仅授权 ${allowed}`, "forbidden");
  }
  return null;
}

export async function dispatchAgentCommand(
  command: string,
  params: AgentParams = {},
  ctx: AgentDispatchContext
): Promise<AgentResult> {
  const started = Date.now();
  const scope = enforceWikiScope(command, params, ctx);
  if (scope) {
    if (ctx.channel !== "cli") {
      appendAgentAudit({
        command,
        actor: ctx.actor,
        channel: ctx.channel,
        siteId: ctx.authorizedSiteId,
        ok: false,
        code: scope.code,
        ms: Date.now() - started,
      });
    }
    return scope;
  }
  const policy = enforcePolicy(command, ctx, params);
  if (policy) {
    if (ctx.channel !== "cli") {
      appendAgentAudit({
        command,
        actor: ctx.actor,
        channel: ctx.channel,
        ok: false,
        code: policy.code,
        ms: Date.now() - started,
      });
    }
    return policy;
  }

  const meta = findManifestCommand(command);
  const remote = ctx.channel === "http" || ctx.channel === "mcp";
  if (meta?.agent_safe === "background_only" && remote) {
    const job = createAgentJob({ command, params, ctx });
    runAgentJobInBackground(job.id, () => executeCommand(command, params, ctx));
    const accepted: AgentResult = {
      ok: true,
      command,
      async: true,
      jobId: job.id,
      data: { jobId: job.id, status: "pending" },
    };
    appendAgentAudit({
      command,
      actor: ctx.actor,
      channel: ctx.channel,
      ok: true,
      async: true,
      jobId: job.id,
      ms: Date.now() - started,
    });
    return accepted;
  }

  const result = await executeCommand(command, params, ctx);
  if (ctx.channel !== "cli") {
    appendAgentAudit({
      command,
      actor: ctx.actor,
      channel: ctx.channel,
      ok: result.ok,
      code: result.code,
      ms: Date.now() - started,
    });
  }
  return result;
}

export function exitCodeForResult(result: AgentResult): number {
  if (result.ok) return 0;
  switch (result.code) {
    case "validation":
    case "conflict":
    case "forbidden":
      return 2;
    case "not_found":
      return 3;
    case "token":
    case "not_configured":
      return 4;
    case "export":
      return 5;
    default:
      return 1;
  }
}
