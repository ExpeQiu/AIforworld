# ADR-007 Agent Gateway（HTTP JSON + MCP）

- 状态：已采纳
- 日期：2026-11-07
- 关联：[ADR-005](ADR-005-同仓TS-CLI供Agent.md)、[ADR-004](ADR-004-门户读API.md)
- 用法：[guide/CLI.md](../guide/CLI.md)、[SKILL.md](../SKILL.md)、[agent/manifest.json](../agent/manifest.json)

## 背景

CMSai 部署在云服务器后，OpenClaw / Hermes / Codex 等需远程维护内容。ADR-005 的本机 Bash CLI 不足以覆盖无 SSH 或偏好 MCP 的客户端。门户公开 API（ADR-004）保持只读，不能兼做写入口。后台也需可在公网登录，而不另开子域。

## 决策

1. 抽出 `src/lib/agent/dispatch.ts`，CLI / HTTP / MCP 共用命令语义与 `agent/manifest.json`。
2. HTTP JSON：`/api/agent/v1/*`（manifest、commands、jobs、mcp），鉴权 `CMS_AGENT_TOKEN`（与 `CMS_API_TOKEN` 分离）。
3. MCP：`cmsai mcp`（stdio）与 `POST|GET /api/agent/v1/mcp`（Streamable HTTP，JSON 响应）。
4. 写操作远程须 `confirm: true`；`human_required` 默认禁止，除非 `CMS_AGENT_ALLOW_DESTRUCTIVE=true`；`vault-import` 标 `local_only`。
5. 长任务 `export-site-verify` 远程入队，返回 `jobId`；`GET /api/agent/v1/jobs/{id}` 查询。
6. 进程只绑 `127.0.0.1:3020`；云上 `CMS_BASE_PATH=/cmsai`，经 `https://www.aiforworld.cn/cmsai` 反代整站（后台 + Agent）。旧路径 `/api/agent/*`、`/cmsai-health` 308 到 `/cmsai/...`。

## 理由

- 单一分发层避免 CLI 与网关双写。
- 分 token 防止门户读密钥被用于写内容。
- HTTP 与 MCP 覆盖 Bash Agent 与工具型 Agent。
- 不挂独立公网 DNS；借 `www.aiforworld.cn` 证书与 `/cmsai` 子路径。

## 云上落地（已部署）

| 项 | 值 |
|---|---|
| 主机 | `111.230.58.40` |
| 安装目录 | `/opt/cmsai` |
| 内容站点根 | `/opt/cmsai-sites/{ai-wiki,autocar-wiki,fanc-wiki,resume}`；门户 `/opt/aiforworld` |
| 登记表 | `/opt/architecture/knowledge-space.yml` |
| 进程 | systemd `cmsai` → `npx next start -H 127.0.0.1 -p 3020` |
| basePath | `/cmsai`（`CMS_BASE_PATH`，见 `next.config.mjs`） |
| 反代 | Nginx `www.aiforworld.cn`：`location ^~ /cmsai` → `127.0.0.1:3020` |
| 发布脚本 | [`deploy.sh`](../deploy.sh) + [`deploy/remote-setup.sh`](../deploy/remote-setup.sh) |
| Token | 后台 **Agent 接入** 页维护（`storage/agent-gateway.json` 优先；否则 `.env` 的 `CMS_AGENT_TOKEN`） |
| 管理页 | `https://www.aiforworld.cn/cmsai/agent` |

### 后台登录

```text
URL      https://www.aiforworld.cn/cmsai/login
用户     ADMIN_USER（默认 admin）
密码     SEED_ADMIN_PASSWORD（见服务器 /opt/cmsai/.env）
```

说明：apex `aiforworld.cn` 当前无 A 记录，请用 **www**。

### Agent 连接

```text
Base     https://www.aiforworld.cn/cmsai/api/agent/v1
Health   https://www.aiforworld.cn/cmsai/api/health
MCP      https://www.aiforworld.cn/cmsai/api/agent/v1/mcp
Auth     Authorization: Bearer <CMS_AGENT_TOKEN>
Actor    可选头 X-CMS-Actor（如 cli:openclaw）
兼容     /api/agent/* 、 /cmsai-health → 308 到 /cmsai/...
```

| 路径 | 说明 |
|---|---|
| `GET /cmsai/api/agent/v1/manifest` | 命令清单 |
| `POST /cmsai/api/agent/v1/commands/:name` | 执行命令；body = params + 可选 `confirm` / `markdown` / `demo` |
| `GET /cmsai/api/agent/v1/jobs/:id` | 长任务状态 |
| `POST\|GET /cmsai/api/agent/v1/mcp` | MCP Streamable HTTP |

```bash
export CMS_AGENT_TOKEN="$(ssh root@111.230.58.40 cat /root/cmsai-agent-token.txt)"
export BASE=https://www.aiforworld.cn/cmsai

curl -sS -X POST -H "Authorization: Bearer $CMS_AGENT_TOKEN" \
  -H "Content-Type: application/json" -H "X-CMS-Actor: cli:openclaw" \
  -d '{"demo":true}' \
  "$BASE/api/agent/v1/commands/health"
```

写草稿：body 带 `confirm: true` 与内联 `markdown`。无 Token → 401。

再发布：本机执行 `bash CMSai/deploy.sh`。

## 后果

- 未配置 `CMS_AGENT_TOKEN` 时 Agent 入口不可用。
- 远程 upsert/validate 用内联 `markdown`，不依赖服务端本地 `--file`。
- 审计：HTTP/MCP → `logs/agent.log`；CLI → `logs/cli.log`。
- 后台与 Agent 均在公网 `/cmsai` 下；登录靠账号口令，Agent 靠独立 Token。
- 生产门户已接真源：`CMS_MOCK_MODE=false`，`CMS_API_URL=http://127.0.0.1:3020/cmsai` + `CMS_API_TOKEN`（与 Agent Token 不同）。本地 verify 仍可用 Mock。
- 媒体库命令：`media-list` / `media-get` / `media-upload` / `media-delete` / `media-publish-creative`（与 CLI、HTTP、MCP 同构）。
