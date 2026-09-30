---
name: cmsai
description: CMSai 多站内容 CLI，供 OpenClaw / Hermes / Cursor 用 Bash 读写 SQLite 真源并导出 Markdown
version: 0.1.0
metadata:
  cli_command: cmsai
  requires_install: true
  agent_safe_commands:
    - health
    - sites-list
    - schema-show
    - docs-list
    - docs-get
    - docs-validate
    - versions-list
    - check
    - space-show
    - vault-map
  human_required_commands:
    - docs-delete
    - restore
---

# cmsai

CMSai 同仓 TypeScript CLI。库为真源。Agent 用 Bash 调用，stdout 为 JSON，日志在 stderr。

## 前置条件

```bash
cd /path/to/CMSai
cp -n .env.example .env.local
npm install
npx tsx src/cli/index.ts --version
```

或 `bin/cmsai` / `npm run cmsai --`。

环境变量：`DATABASE_URL`、`SITE_*_ROOT`、`CMS_CLI_ACTOR`（OpenClaw 设 `cli:openclaw`）。若设置了 `CMS_CLI_TOKEN`，调用须带 `--token` 或 `CMS_CLI_AUTH`。

## Agent 推荐命令

健康检查（agent_safe: true）：

```bash
npx tsx src/cli/index.ts health --format json --demo
```

- 退出码：0 成功 / 1 失败 / 4 token
- 输出字段：`data.db`, `data.sites[]`

查看知识空间（agent_safe: true）：

```bash
npx tsx src/cli/index.ts space show --format json
```

- 输出字段：`data.layers[]`、`data.sites[]`、`data.bridges`、`data.space`

查看站点 schema（agent_safe: true）：

```bash
npx tsx src/cli/index.ts schema show --site ai-wiki --format json
```

- 参数：`--site` = `aiforworld` | `ai-wiki` | `autocar-wiki` | `fanc-wiki` | `resume`
- 输出字段：`data.required`, `data.optional`, `data.types`, `data.domains`

列出 / 读取文档（agent_safe: true）：

```bash
npx tsx src/cli/index.ts docs list --site ai-wiki --status DRAFT --format json
npx tsx src/cli/index.ts docs get --site ai-wiki --slug agent-loop --format json
```

- 退出码：0 成功 / 3 未找到
- `docs get` 字段：`data.body`, `data.frontmatter`, `data.status`

校验不写库（agent_safe: true）：

```bash
npx tsx src/cli/index.ts docs validate --site ai-wiki --file /tmp/draft.md --format json
```

- 退出码：0 成功 / 2 schema 或 related 失败

内容检查（agent_safe: true）：校验已发布 related 与导出清单过期文件，不写库。

```bash
npx tsx src/cli/index.ts check --format json
npx tsx src/cli/index.ts check --site ai-wiki --format json
```

- 退出码：0 通过 / 2 有错误（过期导出或 related 断裂）

查看 Vault 目录对应（agent_safe: true）：

```bash
npx tsx src/cli/index.ts vault map --format json
npx tsx src/cli/index.ts vault map --site ai-wiki --format json
```

- 输出字段：`data.sites[]` 或单站 `data.folders[]`（`vault` / `default_type` / `content` / `urls`）、`data.vault_rel`、`data.env_keys`
- 映射真源：`architecture/vault-map.json`

Vault 导入草稿（write_with_confirm）：默认 dry-run；`--apply` 才写库。

```bash
npx tsx src/cli/index.ts vault import --site ai-wiki --format json
npx tsx src/cli/index.ts vault import --site ai-wiki --apply --format json
```

备份（write_with_confirm）：不复制含密钥的 `.env`。

```bash
npx tsx src/cli/index.ts backup --format json
npx tsx src/cli/index.ts backup --out /tmp/cmsai-backup --format json
```

写入草稿（write_with_confirm）：先把 Markdown（含 frontmatter）落到文件，再 upsert。

```bash
npx tsx src/cli/index.ts docs upsert --site ai-wiki --file /tmp/draft.md --status DRAFT --dry-run --format json
npx tsx src/cli/index.ts docs upsert --site ai-wiki --file /tmp/draft.md --status DRAFT --format json
npx tsx src/cli/index.ts docs publish --site ai-wiki --slug agent-loop --format json
```

- 退出码：0 成功 / 2 校验失败 / 3 未找到
- 禁止交互式 prompt

## 长任务说明

`export --verify` 会跑各站 `verify.sh`，可能数分钟。OpenClaw 用 `sessions_spawn` 或 cron，禁止前台同步死等。

```bash
npx tsx src/cli/index.ts export --site ai-wiki --verify --format json
```

纯导出（无 verify）可短时同步：

```bash
npx tsx src/cli/index.ts export --site ai-wiki --dry-run --format json
npx tsx src/cli/index.ts export --site ai-wiki --format json
```

## 禁止 Agent 调用

| 命令 | 原因 |
|------|------|
| `docs delete --force` | 破坏性删除（只删库，不删仓内 MD） |
| `restore --from` | 写文件系统；仅隔离目录，禁止覆盖业务根 |
| 未带 `--dry-run` / 未确认的 `--apply` | 除非任务单明确授权 |
| git commit / deploy | CLI 不提供；见 ADR-002 |

## 输出解析

- stdout = JSON：`{ "ok", "command", "data" }` 或 `{ "ok": false, "error", "code" }`
- stderr = 结构化日志
- 退出码：`0` 成功；`2` 校验；`3` 未找到；`4` token；`5` 导出/verify；其它 `1`

## OpenClaw 调用

```bash
npx tsx src/cli/index.ts docs get --site ai-wiki --slug agent-loop --format json
sessions_spawn(task="npx tsx src/cli/index.ts export --site ai-wiki --verify --format json", taskName="cmsai-export")
```

`cliBackends` 不是本 CLI 的接入点。
