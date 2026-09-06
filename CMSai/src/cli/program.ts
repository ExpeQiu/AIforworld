import "../../prisma/load-env";
import { Command } from "commander";
import { setLogLevel } from "@/lib/logger";
import { describeSiteSchema } from "@/lib/schema/registry";
import { asRecord, type DocumentStatus } from "@/lib/utils";
import {
  deleteDocumentBySlug,
  getDocumentBySlug,
  listDocuments,
  listVersions,
  restoreVersionBySlug,
  setDocumentStatusBySlug,
  upsertDocumentBySlug,
  validateDocument,
} from "@/lib/services/documents";
import { exportSite, importSite } from "@/lib/services/io";
import { describeKnowledgeSpace } from "@/lib/knowledge-space";
import { healthCheck, listSites, requireSite } from "@/lib/services/sites";
import { appendCliAudit } from "./audit-file";
import { assertCliToken, cliActor } from "./auth";
import { DEMO_DOC_LIST, DEMO_WIKI_DOC } from "./demo";
import { readDocFile } from "./file";
import { defaultIo, emitFail, emitOk, EXIT, type CliIo } from "./output";
import pkg from "../../package.json";

type GlobalOpts = {
  verbose?: boolean;
  quiet?: boolean;
  format?: string;
  demo?: boolean;
  token?: string;
};

class CliExit extends Error {
  constructor(readonly code: number) {
    super(`exit:${code}`);
  }
}

function applyGlobals(opts: GlobalOpts) {
  if (opts.verbose) setLogLevel("debug");
  if (opts.quiet) setLogLevel("warn");
}

function formatOf(cmd: Command): string {
  return (cmd.optsWithGlobals() as GlobalOpts).format || "json";
}

function demoOf(cmd: Command): boolean {
  return Boolean((cmd.optsWithGlobals() as GlobalOpts).demo);
}

function guardSite(siteId: string, command: string, io: CliIo) {
  if (requireSite(siteId)) return null;
  return emitFail(io, command, `未知站点 ${siteId}`, "validation");
}

function parseStatus(raw?: string): DocumentStatus {
  if (!raw) return "DRAFT";
  const upper = raw.toUpperCase();
  if (upper === "PUBLISHED" || upper === "DRAFT") return upper;
  throw new Error("status 只能是 DRAFT 或 PUBLISHED");
}

function isCommanderHelp(err: unknown) {
  return Boolean(
    err && typeof err === "object" && "code" in err && String((err as { code?: string }).code || "").startsWith("commander.")
  );
}

export async function runCli(argv: string[], io: CliIo = defaultIo): Promise<number> {
  let lastCode = EXIT.OK;
  const done = (code: number) => {
    lastCode = code;
    return code;
  };

  const program = new Command();
  program.exitOverride();
  program.configureOutput({
    writeOut: (str) => io.stdout(str.trimEnd()),
    writeErr: (str) => io.stderr(str.trimEnd()),
  });

  program
    .name("cmsai")
    .description("CMSai 内容 CLI，供 OpenClaw / Hermes / 脚本调用")
    .version(pkg.version)
    .option("-v, --verbose", "DEBUG 日志")
    .option("-q, --quiet", "仅 WARNING 及以上")
    .option("--format <fmt>", "json | table", "json")
    .option("--demo", "使用内置示例，不访问外网、尽量不写库")
    .option("--token <token>", "与 CMS_CLI_TOKEN 比对；未配置 token 则本机信任")
    .hook("preAction", (thisCommand) => {
      const opts = thisCommand.optsWithGlobals() as GlobalOpts;
      applyGlobals(opts);
      const auth = assertCliToken(opts.token);
      if (!auth.ok) {
        done(emitFail(io, "auth", auth.error, "token"));
        throw new CliExit(EXIT.TOKEN);
      }
    });

  program
    .command("health")
    .description("库可达与登记表站点路径")
    .action(async () => {
      const data = await healthCheck(demoOf(program));
      done(emitOk(io, "health", data, formatOf(program)));
    });

  const sites = program.command("sites").description("站点");
  sites
    .command("list")
    .description("列出登记表内容站点与路径是否存在")
    .action(async () => done(emitOk(io, "sites-list", listSites(), formatOf(program))));

  const space = program.command("space").description("知识空间登记表");
  space
    .command("show")
    .description("打印知识空间分层、六站与跨站桥")
    .action(async () => {
      try {
        done(emitOk(io, "space-show", describeKnowledgeSpace(demoOf(program)), formatOf(program)));
      } catch (err) {
        done(emitFail(io, "space-show", err instanceof Error ? err.message : String(err), "validation"));
      }
    });

  const schema = program.command("schema").description("站点 frontmatter schema");
  schema
    .command("show")
    .requiredOption("--site <siteId>", "站点 id")
    .description("打印该站字段与枚举")
    .action(async (opts: { site: string }) => {
      const blocked = guardSite(opts.site, "schema-show", io);
      if (blocked != null) return done(blocked);
      done(emitOk(io, "schema-show", describeSiteSchema(opts.site), formatOf(program)));
    });

  const docs = program.command("docs").description("文档");

  docs
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--status <status>", "DRAFT | PUBLISHED")
    .option("--collection <collection>", "集合")
    .option("--q <query>", "标题或 slug")
    .action(async (opts: { site: string; status?: string; collection?: string; q?: string }) => {
      const blocked = guardSite(opts.site, "docs-list", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) return done(emitOk(io, "docs-list", DEMO_DOC_LIST, formatOf(program)));
      const rows = await listDocuments({
        siteId: opts.site,
        status: opts.status,
        collection: opts.collection,
        q: opts.q,
      });
      done(emitOk(io, "docs-list", rows, formatOf(program)));
    });

  docs
    .command("get")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .action(async (opts: { site: string; slug: string }) => {
      const blocked = guardSite(opts.site, "docs-get", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(
          emitOk(
            io,
            "docs-get",
            { ...DEMO_WIKI_DOC, collection: "concepts", frontmatter: DEMO_WIKI_DOC.frontmatter },
            formatOf(program)
          )
        );
      }
      const doc = await getDocumentBySlug(opts.site, opts.slug);
      if (!doc) return done(emitFail(io, "docs-get", "文档不存在", "not_found"));
      done(
        emitOk(
          io,
          "docs-get",
          {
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
          },
          formatOf(program)
        )
      );
    });

  docs
    .command("validate")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--file <path>", "Markdown 文件（含 frontmatter）")
    .option("--status <status>", "DRAFT | PUBLISHED", "DRAFT")
    .action(async (opts: { site: string; file?: string; status?: string }) => {
      const blocked = guardSite(opts.site, "docs-validate", io);
      if (blocked != null) return done(blocked);
      const demo = demoOf(program);
      let input;
      try {
        input = demo && !opts.file ? DEMO_WIKI_DOC : readDocFile(opts.file || "", parseStatus(opts.status));
      } catch (err) {
        return done(emitFail(io, "docs-validate", err instanceof Error ? err.message : String(err), "validation"));
      }
      const result = await validateDocument({ siteId: opts.site, input, skipRelated: demo });
      if (!result.ok) return done(emitFail(io, "docs-validate", result.error, result.code));
      done(
        emitOk(
          io,
          "docs-validate",
          { slug: input.slug, collection: result.collection, frontmatter: result.parsed },
          formatOf(program)
        )
      );
    });

  docs
    .command("upsert")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--file <path>", "Markdown 文件（含 frontmatter）")
    .option("--status <status>", "DRAFT | PUBLISHED", "DRAFT")
    .option("--dry-run", "只校验不写库")
    .action(async (opts: { site: string; file: string; status?: string; dryRun?: boolean }) => {
      const blocked = guardSite(opts.site, "docs-upsert", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(
          emitOk(
            io,
            "docs-upsert",
            { id: "demo", created: true, version: 1, dryRun: true, slug: DEMO_WIKI_DOC.slug },
            formatOf(program)
          )
        );
      }
      let input;
      try {
        input = readDocFile(opts.file, parseStatus(opts.status));
      } catch (err) {
        return done(emitFail(io, "docs-upsert", err instanceof Error ? err.message : String(err), "validation"));
      }
      const result = await upsertDocumentBySlug({
        siteId: opts.site,
        actor: cliActor(),
        input,
        dryRun: opts.dryRun,
      });
      if (!result.ok) return done(emitFail(io, "docs-upsert", result.error, result.code));
      appendCliAudit({
        command: "docs-upsert",
        actor: cliActor(),
        siteId: opts.site,
        slug: input.slug,
        dryRun: Boolean(opts.dryRun),
        id: result.id,
      });
      done(
        emitOk(
          io,
          "docs-upsert",
          {
            id: result.id,
            created: result.created,
            version: result.version,
            dryRun: result.dryRun,
            slug: input.slug,
          },
          formatOf(program)
        )
      );
    });

  docs
    .command("publish")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--dry-run", "只预览不写库")
    .action(async (opts: { site: string; slug: string; dryRun?: boolean }) => {
      done(await runStatus(io, program, opts, "PUBLISHED", "docs-publish"));
    });

  docs
    .command("unpublish")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--dry-run", "只预览不写库")
    .action(async (opts: { site: string; slug: string; dryRun?: boolean }) => {
      done(await runStatus(io, program, opts, "DRAFT", "docs-unpublish"));
    });

  docs
    .command("delete")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--force", "确认删除（只删库，不删仓内 MD）")
    .option("--dry-run", "只预览不写库")
    .action(async (opts: { site: string; slug: string; force?: boolean; dryRun?: boolean }) => {
      const blocked = guardSite(opts.site, "docs-delete", io);
      if (blocked != null) return done(blocked);
      if (!opts.force && !opts.dryRun) {
        return done(emitFail(io, "docs-delete", "删除需要 --force", "validation"));
      }
      if (demoOf(program)) {
        return done(emitOk(io, "docs-delete", { count: 1, slugs: [opts.slug], dryRun: true }, formatOf(program)));
      }
      const result = await deleteDocumentBySlug({
        siteId: opts.site,
        actor: cliActor(),
        slug: opts.slug,
        dryRun: opts.dryRun,
      });
      if (!result.ok) return done(emitFail(io, "docs-delete", result.error, result.code));
      appendCliAudit({
        command: "docs-delete",
        actor: cliActor(),
        siteId: opts.site,
        slug: opts.slug,
        dryRun: Boolean(opts.dryRun),
      });
      done(emitOk(io, "docs-delete", result, formatOf(program)));
    });

  const versions = program.command("versions").description("文档版本");
  versions
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .action(async (opts: { site: string; slug: string }) => {
      const blocked = guardSite(opts.site, "versions-list", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(
          emitOk(
            io,
            "versions-list",
            { documentId: "demo", slug: opts.slug, versions: [{ version: 1, title: "Agent Loop", status: "DRAFT" }] },
            formatOf(program)
          )
        );
      }
      const result = await listVersions(opts.site, opts.slug);
      if (!result.ok) return done(emitFail(io, "versions-list", result.error, result.code));
      done(emitOk(io, "versions-list", result, formatOf(program)));
    });

  versions
    .command("restore")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .requiredOption("--version <n>", "版本号", (v) => Number(v))
    .option("--dry-run", "只预览不写库")
    .action(async (opts: { site: string; slug: string; version: number; dryRun?: boolean }) => {
      const blocked = guardSite(opts.site, "versions-restore", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(emitOk(io, "versions-restore", { from: opts.version, to: opts.version + 1, dryRun: true }, formatOf(program)));
      }
      const result = await restoreVersionBySlug({
        siteId: opts.site,
        actor: cliActor(),
        slug: opts.slug,
        version: opts.version,
        dryRun: opts.dryRun,
      });
      if (!result.ok) return done(emitFail(io, "versions-restore", result.error, result.code));
      appendCliAudit({
        command: "versions-restore",
        actor: cliActor(),
        siteId: opts.site,
        slug: opts.slug,
        version: opts.version,
        dryRun: Boolean(opts.dryRun),
      });
      done(emitOk(io, "versions-restore", result, formatOf(program)));
    });

  program
    .command("export")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--include-draft", "含草稿")
    .option("--verify", "导出后跑该站 verify.sh")
    .option("--dry-run", "只列出将导出的 slug")
    .action(async (opts: { site: string; includeDraft?: boolean; verify?: boolean; dryRun?: boolean }) => {
      const blocked = guardSite(opts.site, "export", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(
          emitOk(
            io,
            "export",
            { dryRun: true, wouldExport: 1, slugs: [DEMO_WIKI_DOC.slug], runVerify: Boolean(opts.verify) },
            formatOf(program)
          )
        );
      }
      const result = await exportSite({
        siteId: opts.site,
        includeDraft: Boolean(opts.includeDraft),
        runVerify: Boolean(opts.verify),
        actor: cliActor(),
        dryRun: opts.dryRun,
      });
      if (!result.ok) return done(emitFail(io, "export", result.error, result.code));
      appendCliAudit({
        command: "export",
        actor: cliActor(),
        siteId: opts.site,
        dryRun: Boolean(opts.dryRun),
        verify: Boolean(opts.verify),
      });
      done(emitOk(io, "export", result, formatOf(program)));
    });

  program
    .command("import")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--overwrite", "覆盖库中已有 slug")
    .option("--dry-run", "只统计不写库")
    .action(async (opts: { site: string; overwrite?: boolean; dryRun?: boolean }) => {
      const blocked = guardSite(opts.site, "import", io);
      if (blocked != null) return done(blocked);
      if (demoOf(program)) {
        return done(emitOk(io, "import", { dryRun: true, wouldImport: 0, wouldSkip: 0, siteId: opts.site }, formatOf(program)));
      }
      const result = await importSite({
        siteId: opts.site,
        overwrite: Boolean(opts.overwrite),
        actor: cliActor(),
        dryRun: opts.dryRun,
      });
      if (!result.ok) return done(emitFail(io, "import", result.error, result.code));
      appendCliAudit({
        command: "import",
        actor: cliActor(),
        siteId: opts.site,
        overwrite: Boolean(opts.overwrite),
        dryRun: Boolean(opts.dryRun),
      });
      done(emitOk(io, "import", result, formatOf(program)));
    });

  try {
    await program.parseAsync(argv, { from: "user" });
    return lastCode;
  } catch (err) {
    if (err instanceof CliExit) return err.code;
    if (isCommanderHelp(err)) return EXIT.OK;
    const message = err instanceof Error ? err.message : String(err);
    return emitFail(io, "cmsai", message, "unknown");
  }
}

async function runStatus(
  io: CliIo,
  program: Command,
  opts: { site: string; slug: string; dryRun?: boolean },
  status: DocumentStatus,
  command: string
) {
  const blocked = guardSite(opts.site, command, io);
  if (blocked != null) return blocked;
  if (demoOf(program)) {
    return emitOk(io, command, { count: 1, slug: opts.slug, status, dryRun: true }, formatOf(program));
  }
  const result = await setDocumentStatusBySlug({
    siteId: opts.site,
    actor: cliActor(),
    slug: opts.slug,
    status,
    dryRun: opts.dryRun,
  });
  if (!result.ok) return emitFail(io, command, result.error, result.code);
  appendCliAudit({
    command,
    actor: cliActor(),
    siteId: opts.site,
    slug: opts.slug,
    status,
    dryRun: Boolean(opts.dryRun),
  });
  return emitOk(io, command, { ...result, slug: opts.slug, status }, formatOf(program));
}
