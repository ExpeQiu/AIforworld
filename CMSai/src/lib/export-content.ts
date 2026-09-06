import fs from "fs";
import path from "path";
import { spawn } from "child_process";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { writeMarkdownFile } from "@/lib/md-io";
import { collectionFromType, exportRelPath } from "@/lib/content-path";
import { missingRelated, parseFrontmatter } from "@/lib/schema/registry";
import { getSiteDef, resolveSitePaths } from "@/lib/sites-config";
import { asRecord } from "@/lib/utils";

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
    return out;
  }
  const rest = { ...raw };
  delete rest.collection;
  return { ...rest, slug: raw.slug };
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

  const job = await prisma.exportJob.create({
    data: {
      siteId: opts.siteId,
      status: "RUNNING",
      includeDraft: opts.includeDraft,
      runVerify: opts.runVerify,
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
    const docs = await prisma.document.findMany({
      where: {
        siteId: opts.siteId,
        ...(opts.includeDraft ? {} : { status: "PUBLISHED" }),
      },
    });
    const slugs = new Set(docs.map((d) => d.slug));
    let exported = 0;

    for (const doc of docs) {
      const fm = asRecord(doc.frontmatter);
      const payload =
        def.kind === "portal"
          ? { ...fm, title: doc.title, slug: doc.slug, collection: doc.collection }
          : { ...fm, title: doc.title, slug: doc.slug };
      const parsed = parseFrontmatter(opts.siteId, payload);
      if (!parsed.success) {
        throw new Error(`${doc.slug}: ${parsed.error}`);
      }
      const related = (parsed.data as { related?: string[] }).related;
      const missing = missingRelated(related, slugs);
      if (missing.length) {
        throw new Error(`${doc.slug}: related 不存在 ${missing.join(", ")}`);
      }
      const collection =
        def.kind === "wiki"
          ? collectionFromType(String((parsed.data as { type?: string }).type ?? doc.collection))
          : doc.collection;
      const rel = exportRelPath(collection, doc.slug);
      const full = path.join(contentRoot, rel);
      writeMarkdownFile(full, dumpFrontmatter(opts.siteId, asRecord(parsed.data)), doc.body);
      append(`wrote ${rel}`);
      exported += 1;
    }

    let verifyCode: number | null = null;
    if (opts.runVerify) {
      if (!rootPath || !fs.existsSync(rootPath)) {
        throw new Error(`站点根目录不存在: ${rootPath}`);
      }
      append(`verify: ${verifyCommand} cwd=${rootPath}`);
      verifyCode = await runVerify(rootPath, verifyCommand, append);
      if (verifyCode !== 0) {
        throw new Error(`verify 失败 exit=${verifyCode}`);
      }
    }

    await prisma.exportJob.update({
      where: { id: job.id },
      data: {
        status: "SUCCESS",
        exported,
        verifyCode,
        logPath,
        finishedAt: new Date(),
      },
    });
    await prisma.auditLog.create({
      data: {
        actor: opts.actor,
        action: "export",
        siteId: opts.siteId,
        detail: `exported=${exported} verify=${opts.runVerify} job=${job.id}`,
      },
    });
    log("info", "export_done", { siteId: opts.siteId, jobId: job.id, exported, verifyCode });
    return { jobId: job.id, exported, verifyCode, logPath };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    append(`ERROR ${message}`);
    await prisma.exportJob.update({
      where: { id: job.id },
      data: {
        status: "FAILED",
        error: message,
        logPath,
        finishedAt: new Date(),
      },
    });
    log("error", "export_failed", { siteId: opts.siteId, jobId: job.id, error: message });
    throw err;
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
