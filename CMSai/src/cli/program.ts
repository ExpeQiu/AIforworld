import "../../prisma/load-env";
import { Command } from "commander";
import { setLogLevel } from "@/lib/logger";
import { dispatchAgentCommand, exitCodeForResult } from "@/lib/agent/dispatch";
import type { AgentParams, AgentResult } from "@/lib/agent/types";
import { assertCliToken, cliActor } from "./auth";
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

function isCommanderHelp(err: unknown) {
  return Boolean(
    err &&
      typeof err === "object" &&
      "code" in err &&
      String((err as { code?: string }).code || "").startsWith("commander.")
  );
}

function emitResult(io: CliIo, result: AgentResult, format: string): number {
  if (result.ok) {
    return emitOk(io, result.command, result.data, format);
  }
  return emitFail(io, result.command, result.error || "error", result.code || "unknown", result.data);
}

async function run(
  io: CliIo,
  program: Command,
  command: string,
  params: AgentParams = {}
): Promise<number> {
  const result = await dispatchAgentCommand(command, params, {
    channel: "cli",
    actor: cliActor(),
    demo: demoOf(program),
    confirm: true,
  });
  return emitResult(io, result, formatOf(program));
}

export async function runCli(argv: string[], io: CliIo = defaultIo): Promise<number> {
  let lastCode: number = EXIT.OK;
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
    .action(async () => done(await run(io, program, "health")));

  const sites = program.command("sites").description("站点");
  sites
    .command("list")
    .description("列出登记表内容站点与路径是否存在")
    .action(async () => done(await run(io, program, "sites-list")));

  const space = program.command("space").description("知识空间登记表");
  space
    .command("show")
    .description("打印知识空间分层、六站与跨站桥")
    .action(async () => done(await run(io, program, "space-show")));

  const schema = program.command("schema").description("站点 frontmatter schema");
  schema
    .command("show")
    .requiredOption("--site <siteId>", "站点 id")
    .description("打印该站字段与枚举")
    .action(async (opts: { site: string }) => done(await run(io, program, "schema-show", opts)));

  const docs = program.command("docs").description("文档");

  docs
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--status <status>", "DRAFT | PUBLISHED")
    .option("--collection <collection>", "集合")
    .option("--q <query>", "标题或 slug")
    .action(async (opts) => done(await run(io, program, "docs-list", opts)));

  docs
    .command("get")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .action(async (opts) => done(await run(io, program, "docs-get", opts)));

  docs
    .command("validate")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--file <path>", "Markdown 文件（含 frontmatter）")
    .option("--markdown <text>", "内联 Markdown（含 frontmatter）")
    .option("--status <status>", "DRAFT | PUBLISHED", "DRAFT")
    .action(async (opts) => done(await run(io, program, "docs-validate", opts)));

  docs
    .command("upsert")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--file <path>", "Markdown 文件（含 frontmatter）")
    .option("--markdown <text>", "内联 Markdown（含 frontmatter）")
    .option("--status <status>", "DRAFT | PUBLISHED", "DRAFT")
    .option("--dry-run", "只校验不写库")
    .action(async (opts: { site: string; file?: string; markdown?: string; status?: string; dryRun?: boolean }) => {
      if (!opts.file && !opts.markdown && !demoOf(program)) {
        return done(emitFail(io, "docs-upsert", "需要 --file 或 --markdown", "validation"));
      }
      done(
        await run(io, program, "docs-upsert", {
          site: opts.site,
          file: opts.file,
          markdown: opts.markdown,
          status: opts.status,
          dryRun: opts.dryRun,
        })
      );
    });

  docs
    .command("publish")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "docs-publish", opts)));

  docs
    .command("unpublish")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "docs-unpublish", opts)));

  docs
    .command("delete")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .option("--force", "确认删除（只删库，不删仓内 MD）")
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "docs-delete", opts)));

  const versions = program.command("versions").description("文档版本");
  versions
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .action(async (opts) => done(await run(io, program, "versions-list", opts)));

  versions
    .command("restore")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；履历站 slug 跨集合重复时必填")
    .requiredOption("--version <n>", "版本号", (v) => Number(v))
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "versions-restore", opts)));

  program
    .command("export")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--include-draft", "草稿预览导出，不写入正式 content/")
    .option("--verify", "导出后跑该站 verify.sh")
    .option("--dry-run", "只列出将导出的 slug")
    .option("--rollback", "恢复上一成功发布版本")
    .option("--version <id>", "回滚到指定发布版本")
    .action(
      async (opts: {
        site: string;
        includeDraft?: boolean;
        verify?: boolean;
        dryRun?: boolean;
        rollback?: boolean;
        version?: string;
      }) => {
        const command = opts.verify ? "export-site-verify" : "export-site";
        done(
          await run(io, program, command, {
            site: opts.site,
            includeDraft: opts.includeDraft,
            dryRun: opts.dryRun,
            rollback: opts.rollback,
            version: opts.version,
          })
        );
      }
    );

  program
    .command("import")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--overwrite", "覆盖库中已有 slug")
    .option("--dry-run", "只统计不写库")
    .action(async (opts) => done(await run(io, program, "import-site", opts)));

  const review = program.command("review").description("审核");
  review
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--limit <n>", "条数上限", (v) => Number(v))
    .action(async (opts) => done(await run(io, program, "review-list", opts)));
  review
    .command("approve")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；slug 跨集合重复时必填")
    .option("--note <note>", "审核备注")
    .action(async (opts) => done(await run(io, program, "review-approve", opts)));
  review
    .command("reject")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--slug <slug>", "文档 slug")
    .option("--collection <collection>", "集合；slug 跨集合重复时必填")
    .option("--note <note>", "驳回理由")
    .action(async (opts) => done(await run(io, program, "review-reject", opts)));

  program
    .command("check")
    .description("校验 related 与导出清单过期文件")
    .option("--site <siteId>", "站点 id，缺省则各内容站全检")
    .action(async (opts) => done(await run(io, program, "check", opts)));

  const vault = program.command("vault").description("本机 Vault 素材导入 CMS");
  vault
    .command("map")
    .description("打印 Obsidian 目录与 CMS type / Wiki content 的对应")
    .option("--site <siteId>", "Wiki 站点 id；缺省三座 Wiki")
    .action(async (opts) => done(await run(io, program, "vault-map", opts)));
  vault
    .command("import")
    .requiredOption("--site <siteId>", "Wiki 站点 id")
    .option("--root <path>", "Vault 根目录，缺省读 VAULT_*_ROOT / DOCUMENT_WIKI_ROOT")
    .option("--apply", "写入草稿；默认只预览")
    .option("--overwrite", "覆盖 CMS 已有同 slug")
    .action(async (opts) => done(await run(io, program, "vault-import", opts)));

  const media = program.command("media").description("媒体库（图片资产）");
  media
    .command("list")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--kind <kind>", "cover | illustration | brand | screenshot | other")
    .option("--limit <n>", "条数上限", (v) => Number(v))
    .action(async (opts) => done(await run(io, program, "media-list", opts)));
  media
    .command("get")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--id <id>", "素材 id")
    .action(async (opts) => done(await run(io, program, "media-get", opts)));
  media
    .command("upload")
    .requiredOption("--site <siteId>", "站点 id")
    .option("--file <path>", "本机图片路径")
    .option("--content-base64 <b64>", "远程/内联用 base64 内容")
    .option("--filename <name>", "配合 content-base64 的文件名")
    .option("--mime <mime>", "mime，缺省按扩展名推断")
    .option("--kind <kind>", "cover | illustration | brand | screenshot | other", "cover")
    .option("--dry-run", "只校验不写库")
    .action(
      async (opts: {
        site: string;
        file?: string;
        contentBase64?: string;
        filename?: string;
        mime?: string;
        kind?: string;
        dryRun?: boolean;
      }) => {
        if (!opts.file && !opts.contentBase64 && !demoOf(program)) {
          return done(emitFail(io, "media-upload", "需要 --file 或 --content-base64", "validation"));
        }
        done(
          await run(io, program, "media-upload", {
            site: opts.site,
            file: opts.file,
            content_base64: opts.contentBase64,
            filename: opts.filename,
            mime: opts.mime,
            kind: opts.kind,
            dryRun: opts.dryRun,
          })
        );
      }
    );
  media
    .command("delete")
    .requiredOption("--site <siteId>", "站点 id")
    .requiredOption("--id <id>", "素材 id")
    .option("--force", "确认删除")
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "media-delete", opts)));
  media
    .command("publish-creative")
    .description("门户：将素材生成为创意 media 文档草稿")
    .requiredOption("--site <siteId>", "站点 id（须为 aiforworld）")
    .requiredOption("--id <id>", "素材 id")
    .option("--dry-run", "只预览不写库")
    .action(async (opts) => done(await run(io, program, "media-publish-creative", opts)));

  program
    .command("backup")
    .description("备份 SQLite、媒体与登记表")
    .option("--out <dir>", "备份目录")
    .action(async (opts) => done(await run(io, program, "backup", opts)));

  program
    .command("restore")
    .description("恢复到隔离目录，拒绝覆盖业务目录")
    .requiredOption("--from <dir>", "备份目录")
    .option("--target <dir>", "隔离目标目录")
    .action(async (opts) => done(await run(io, program, "restore", opts)));

  program
    .command("mcp")
    .description("启动 MCP stdio 服务（供 Codex / Cursor 对接）")
    .action(async () => {
      const { runMcpStdio } = await import("./mcp-server");
      await runMcpStdio();
      done(EXIT.OK);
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

export { exitCodeForResult };
