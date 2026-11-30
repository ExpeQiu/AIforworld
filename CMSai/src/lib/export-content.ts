import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import matter from "gray-matter";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { collectionFromType, exportRelPath } from "@/lib/content-path";
import { missingRelated, parseFrontmatter } from "@/lib/schema/registry";
import { productLinkIssues, relatedSlugSet, type CheckDoc } from "@/lib/services/content-check";
import { getSiteDef, resolveSitePaths } from "@/lib/sites-config";
import { asRecord } from "@/lib/utils";
import {
  acquireExportLock,
  applyManifest,
  buildManifest,
  copyManaged,
  previewContentRoot,
  readManifest,
  releasesDir,
  restoreSnapshot,
  stagingDir,
  writeStaging,
} from "@/lib/export-release";

function dumpFrontmatter(siteId: string, raw: Record<string, unknown>) {
  if (siteId === "aiforworld") {
    const out: Record<string, unknown> = {
      title: raw.title ?? "",
      summary: raw.summary ?? "",
    };
    if (raw.subtitle) out.subtitle = raw.subtitle;
    if (raw.image) out.image = raw.image;
    if (raw.group) out.group = raw.group;
    if (raw.order != null) out.order = raw.order;
    if (Array.isArray(raw.tech_ips) && raw.tech_ips.length) out.tech_ips = raw.tech_ips;
    if (raw.series) out.series = raw.series;
    if (raw.part != null) out.part = raw.part;
    if (raw.published_at) out.published_at = raw.published_at;
    return out;
  }
  if (siteId === "resume" && raw.collection === "profile") {
    const out: Record<string, unknown> = { ...raw, name: raw.name ?? raw.title ?? "" };
    delete out.collection;
    delete out.title;
    delete out.slug;
    return out;
  }
  const rest = { ...raw };
  delete rest.collection;
  return { ...rest, slug: raw.slug, title: raw.title };
}

function serializeMarkdown(frontmatter: Record<string, unknown>, body: string) {
  return matter.stringify(body.endsWith("\n") ? body : `${body}\n`, frontmatter);
}

export async function exportSiteDocuments(opts: {
  siteId: string;
  includeDraft: boolean;
  runVerify: boolean;
  actor: string;
}) {
  const def = getSiteDef(opts.siteId);
  if (!def) throw new Error(`未知站点 ${opts.siteId}`);
  const { rootPath, contentRoot, verifyCommand } = resolveSitePaths(def);
  if (!contentRoot) throw new Error(`${def.envRoot} 未配置`);
  if (!rootPath) throw new Error(`站点根目录未配置`);

  const kind = opts.includeDraft ? "preview" : "publish";
  const targetRoot = kind === "preview" ? previewContentRoot(rootPath) : contentRoot;
  const unlock = acquireExportLock(rootPath);

  const job = await prisma.exportJob.create({
    data: {
      siteId: opts.siteId,
      status: "RUNNING",
      includeDraft: opts.includeDraft,
      runVerify: opts.runVerify,
      kind,
    },
  });
  const logPath = path.join(process.cwd(), "logs", `export-${job.id}.log`);
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  const lines: string[] = [];
  const append = (msg: string) => {
    lines.push(msg);
    fs.writeFileSync(logPath, lines.join("\n") + "\n", "utf8");
  };

  try {
    // publish 模式也要取全部文档：未审核/未发布的文档不能被当成「已删除」而裁掉，
    // 否则审核模型一旦把页面置为 DRAFT，export 会把它从 content/ 里删掉 —— 线上掉页。
    const docs = await prisma.document.findMany({
      where: {
        siteId: opts.siteId,
        ...(opts.includeDraft ? {} : { status: { not: "ARCHIVED" } }),
      },
    });
    const prepared: Array<{ rel: string; body: string; slug: string }> = [];

    if (opts.siteId === "products") {
      const refs = await prisma.document.findMany({
        where: {
          status: "PUBLISHED",
          siteId: { in: ["resume", "aiforworld", "ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"] },
        },
        select: { siteId: true, collection: true, slug: true, status: true },
      });
      const linkDocs: CheckDoc[] = docs.map((doc) => ({
        slug: doc.slug,
        collection: doc.collection,
        status: doc.status,
        frontmatter: asRecord(doc.frontmatter),
      }));
      const linkIssues = productLinkIssues(linkDocs, refs, { publishedOnly: !opts.includeDraft });
      if (linkIssues.length) {
        throw new Error(linkIssues.map((issue) => `${issue.slug}: ${issue.message}`).join("；"));
      }
      log("info", "product_link_check", { siteId: opts.siteId, refs: refs.length, issues: 0 });
    }

    for (const doc of docs) {
      const fm = asRecord(doc.frontmatter);
      const payload =
        def.kind === "wiki"
          ? { ...fm, title: doc.title, slug: doc.slug }
          : { ...fm, title: doc.title, slug: doc.slug, collection: doc.collection };
      const parsed = parseFrontmatter(opts.siteId, payload);
      if (!parsed.success) {
        throw new Error(`${doc.collection}/${doc.slug}: ${parsed.error}`);
      }
      const related = (parsed.data as { related?: string[] }).related;
      const missing = missingRelated(related, relatedSlugSet(opts.siteId, docs, doc.collection));
      if (missing.length) {
        throw new Error(`${doc.collection}/${doc.slug}: related 不存在 ${missing.join(", ")}`);
      }
      const collection =
        def.kind === "wiki"
          ? collectionFromType(String((parsed.data as { type?: string }).type ?? doc.collection))
          : doc.collection;
      const series =
        collection === "articles"
          ? String((parsed.data as { series?: string }).series ?? fm.series ?? "")
          : undefined;
      const rel = exportRelPath(collection, doc.slug, { series, siteId: opts.siteId });
      if (rel.includes("..")) throw new Error(`${doc.slug}: 非法导出路径`);
      const approved = doc.reviewStatus === "APPROVED";
      if (!opts.includeDraft && (doc.status !== "PUBLISHED" || !approved)) {
        // 未发布或未审核通过：保留磁盘上现有文件，不覆盖、不裁剪。
        // 这一步是审核闸门的最后一环 —— 未审内容不得写回 content/ 变成线上内容。
        const existing = path.join(targetRoot, rel);
        if (fs.existsSync(existing)) {
          prepared.push({ rel, body: fs.readFileSync(existing, "utf8"), slug: doc.slug });
        }
        continue;
      }
      const body = serializeMarkdown(dumpFrontmatter(opts.siteId, asRecord(parsed.data)), doc.body);
      prepared.push({ rel, body, slug: doc.slug });
    }

    const version = job.id;
    const next = buildManifest({
      siteId: opts.siteId,
      kind,
      files: prepared,
      version,
    });
    const staging = stagingDir(rootPath, version);
    writeStaging(staging, prepared);
    append(`staged ${prepared.length} files version=${version} kind=${kind}`);

    const previous = kind === "publish" ? readManifest(targetRoot) : null;
    const snapshot = path.join(releasesDir(rootPath), previous?.version || `pre-${version}`);
    if (kind === "publish") {
      copyManaged(targetRoot, previous, snapshot);
    }

    const { pruned } = applyManifest({
      contentRoot: targetRoot,
      stagingRoot: staging,
      previous,
      next,
    });
    append(`applied pruned=${pruned.length}`);

    let verifyCode: number | null = null;
    if (opts.runVerify && kind === "publish") {
      if (!fs.existsSync(rootPath)) {
        throw new Error(`站点根目录不存在: ${rootPath}`);
      }
      append(`verify: ${verifyCommand} cwd=${rootPath}`);
      verifyCode = await runVerify(rootPath, verifyCommand, append);
      if (verifyCode !== 0) {
        restoreSnapshot(targetRoot, snapshot, previous);
        append("verify failed, restored previous release");
        throw new Error(`verify 失败 exit=${verifyCode}`);
      }
    }

    await prisma.exportJob.update({
      where: { id: job.id },
      data: {
        status: "SUCCESS",
        exported: prepared.length,
        verifyCode,
        logPath,
        version,
        manifestPath: path.join(targetRoot, ".cms-manifest.json"),
        previousVersion: previous?.version ?? null,
        kind,
        finishedAt: new Date(),
      },
    });
    await prisma.auditLog.create({
      data: {
        actor: opts.actor,
        action: kind === "preview" ? "export-preview" : "export",
        siteId: opts.siteId,
        detail: `exported=${prepared.length} verify=${opts.runVerify} pruned=${pruned.length} job=${job.id}`,
      },
    });
    log("info", "export_done", {
      siteId: opts.siteId,
      jobId: job.id,
      exported: prepared.length,
      verifyCode,
      kind,
    });
    return {
      jobId: job.id,
      exported: prepared.length,
      verifyCode,
      logPath,
      version,
      pruned,
      kind,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    append(`ERROR ${message}`);
    await prisma.exportJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        error: message,
        logPath,
        kind,
        finishedAt: new Date(),
      },
    });
    log("error", "export_failed", { siteId: opts.siteId, jobId: job.id, error: message });
    throw err;
  } finally {
    unlock();
  }
}

export async function rollbackSiteExport(opts: { siteId: string; actor: string; version?: string }) {
  const def = getSiteDef(opts.siteId);
  if (!def) throw new Error(`未知站点 ${opts.siteId}`);
  const { rootPath, contentRoot } = resolveSitePaths(def);
  if (!rootPath || !contentRoot) throw new Error("站点路径未配置");
  const unlock = acquireExportLock(rootPath);
  try {
    const current = readManifest(contentRoot);
    const targetVersion =
      opts.version ||
      (
        await prisma.exportJob.findFirst({
          where: { siteId: opts.siteId, status: "SUCCESS", kind: "publish" },
          orderBy: { finishedAt: "desc" },
        })
      )?.previousVersion;
    if (!targetVersion) throw new Error("没有可回滚的成功版本");
    const snapshot = path.join(releasesDir(rootPath), targetVersion);
    if (!fs.existsSync(snapshot)) throw new Error(`找不到发布快照 ${targetVersion}`);
    const previous = readManifest(snapshot) || current;
    restoreSnapshot(contentRoot, snapshot, previous);
    await prisma.auditLog.create({
      data: {
        actor: opts.actor,
        action: "export-rollback",
        siteId: opts.siteId,
        detail: `to=${targetVersion}`,
      },
    });
    log("info", "export_rollback", { siteId: opts.siteId, version: targetVersion });
    return { siteId: opts.siteId, version: targetVersion };
  } finally {
    unlock();
  }
}

function runVerify(cwd: string, command: string, append: (msg: string) => void): Promise<number> {
  const timeout = Number(process.env.VERIFY_TIMEOUT_MS || 900000);
  return new Promise((resolve) => {
    const child = spawn("bash", ["-lc", command], {
      cwd,
      env: process.env,
    });
    child.stdout.on("data", (buf: Buffer) => append(buf.toString()));
    child.stderr.on("data", (buf: Buffer) => append(buf.toString()));
    const timer = setTimeout(() => {
      child.kill("SIGTERM");
      append("verify timeout");
      resolve(124);
    }, timeout);
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code ?? 1);
    });
  });
}
