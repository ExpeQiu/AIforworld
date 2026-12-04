# CMSai CLI 与 Agent Gateway

命令 `cmsai`。给本机脚本与 OpenClaw / Hermes / Codex 等用。库仍是真源，契约见 [SKILL.md](../SKILL.md) 与 [agent/manifest.json](../agent/manifest.json)。进程启停见工作区 [`bin/space`](../../guide/CLI.md)，不要用本命令管端口。云上双传输见 [ADR-007](../ADR/ADR-007-Agent-Gateway-HTTP-MCP.md)。

```bash
npx tsx src/cli/index.ts --help
# 或
npm run cmsai -- health --format json --demo
./bin/cmsai docs list --site ai-wiki --format json
```

## 命令

| 命令 | 说明 |
|------|------|
| `health` | 库与登记表站点路径 |
| `sites list` | 内容站点（门户、三 Wiki、个人履历 `resume`、产品 `products`） |
| `space show` | 知识空间分层、六站与跨站桥 |
| `schema show --site` | 该站 frontmatter 字段。产品站必填含 `line`、`skills`、`page` |
| `docs list/get/validate` | 只读；validate/upsert 支持 `--file` 或 `--markdown` |
| `docs upsert` | 按集合 + slug 创建或更新 |
| `docs publish/unpublish` | 改状态 |
| `docs delete --force` | 只删库 |
| `versions list/restore` | 版本 |
| `export` / `import` | 导出到仓 / 从仓导入。`export --include-draft` 为预览；`export --rollback` 回滚上一成功版本 |
| `check [--site]` | related、产品站 `skills`/`wiki`，以及 `.cms-manifest.json` 过期文件；有错误退出 2 |
| `vault map [--site]` | Obsidian 中文目录 ↔ CMS type ↔ Wiki `content/` |
| `vault import --site` | 从本机 Vault 导入 Wiki，默认 dry-run，`--apply` 写草稿，冲突需 `--overwrite`（仅本机） |
| `media list/get` | 媒体库只读；可按 `kind` 筛 |
| `media upload` | 上传图片；本机 `--file`，远程/Agent 用 `--content-base64` + `--filename` |
| `media delete --force` | 删库记录与文件 |
| `media publish-creative` | 门户：素材 → 创意 `media` 文档草稿 |
| `backup [--out]` | SQLite `.backup`、媒体与登记表 |
| `restore --from --target` | 恢复到隔离目录，拒绝覆盖业务根 |
| `mcp` | 启动 MCP stdio（供 Codex / Cursor） |

全局：`--format json|table`（默认 json）、`--demo`、`--dry-run`（写入）、`-v/-q`、`--token`。

退出码：`0` 成功；`2` 校验；`3` 未找到；`4` token；`5` 导出/verify；其它 `1`。

## HTTP JSON（云上）

需在对应 Wiki 的「MCP管理」里配置该站 Token（不再使用一把全局 `CMS_AGENT_TOKEN`）。云上整站挂在 `/cmsai`（任意机器可连）：

- 后台：`https://www.aiforworld.cn/cmsai/login`
- Agent Base：`https://www.aiforworld.cn/cmsai/api/agent/v1`
- Health：`https://www.aiforworld.cn/cmsai/api/health`
- 部署：`bash CMSai/deploy.sh` → `/opt/cmsai` + `CMS_BASE_PATH=/cmsai`

```bash
export CMS_AGENT_TOKEN='…'   # 该 Wiki 在 MCP管理 中生成的 Token
export BASE=https://www.aiforworld.cn/cmsai

curl -sS -H "Authorization: Bearer $CMS_AGENT_TOKEN" \
  $BASE/api/agent/v1/manifest

curl -sS -X POST -H "Authorization: Bearer $CMS_AGENT_TOKEN" \
  -H "Content-Type: application/json" -H "X-CMS-Actor: cli:openclaw" \
  -d '{"demo":true}' \
  $BASE/api/agent/v1/commands/health

# 写操作须 confirm + markdown
curl -sS -X POST -H "Authorization: Bearer $CMS_AGENT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"site":"ai-wiki","confirm":true,"status":"DRAFT","markdown":"---\nslug: x\ntitle: X\n..."}' \
  $BASE/api/agent/v1/commands/docs-upsert
```

| 路径 | 说明 |
|------|------|
| `GET /cmsai/api/agent/v1/manifest` | 命令清单 |
| `POST /cmsai/api/agent/v1/commands/:name` | 执行命令；body=params |
| `GET /cmsai/api/agent/v1/jobs/:id` | 长任务状态 |
| `POST\|GET /cmsai/api/agent/v1/mcp` | MCP Streamable HTTP |

与门户 `CMS_API_TOKEN` 分离。破坏性命令默认 403，除非 `CMS_AGENT_ALLOW_DESTRUCTIVE=true` 且 `confirm=true`。

## MCP

```bash
# stdio（本机或 SSH）
cmsai mcp

# 远程：同一 Agent Token，URL 指向 /api/agent/v1/mcp
```

工具名与 manifest `commands[].name` 一致；写类工具需 `confirm=true`。

## Agent 习惯

写文：远程传 `markdown`；本机可先落文件再 `docs upsert --file`。禁止交互。`export --verify` 在 HTTP/MCP 为异步 `jobId`。删除不要自动跑。`vault import` 仅 CLI。

`CMS_CLI_ACTOR` → `logs/cli.log`；HTTP/MCP → `logs/agent.log`（可用 `X-CMS-Actor`）。
