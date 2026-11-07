# ADR-007 Agent Gateway（HTTP JSON + MCP）

- 状态：已采纳
- 日期：2026-11-07
- 关联：[ADR-005](ADR-005-同仓TS-CLI供Agent.md)、[ADR-004](ADR-004-门户读API.md)
- 用法：[guide/CLI.md](../guide/CLI.md)、[SKILL.md](../SKILL.md)、[agent/manifest.json](../agent/manifest.json)

## 背景

CMSai 部署在云服务器后，OpenClaw / Hermes / Codex 等需远程维护内容。ADR-005 的本机 Bash CLI 不足以覆盖无 SSH 或偏好 MCP 的客户端。门户公开 API（ADR-004）保持只读，不能兼做写入口。

## 决策

1. 抽出 `src/lib/agent/dispatch.ts`，CLI / HTTP / MCP 共用命令语义与 `agent/manifest.json`。
2. HTTP JSON：`/api/agent/v1/*`（manifest、commands、jobs、mcp），鉴权 `CMS_AGENT_TOKEN`（与 `CMS_API_TOKEN` 分离）。
3. MCP：`cmsai mcp`（stdio）与 `POST|GET /api/agent/v1/mcp`（Streamable HTTP，JSON 响应）。
4. 写操作远程须 `confirm: true`；`human_required` 默认禁止，除非 `CMS_AGENT_ALLOW_DESTRUCTIVE=true`；`vault-import` 标 `local_only`。
5. 长任务 `export-site-verify` 远程入队，返回 `jobId`；`GET /api/agent/v1/jobs/{id}` 查询。
6. 进程只绑 `127.0.0.1:3020`；对外经 HTTPS 反代暴露 **仅** Agent 路径（任意机器可连，靠 Token）。

## 理由

- 单一分发层避免 CLI 与网关双写。
- 分 token 防止门户读密钥被用于写内容。
- HTTP 与 MCP 覆盖 Bash Agent 与工具型 Agent。
- 不挂独立公网 DNS；借 `www.aiforworld.cn` 证书与反代，缩小暴露面。

## 云上落地（已部署）

| 项 | 值 |
|---|---|
| 主机 | `111.230.58.40` |
| 安装目录 | `/opt/cmsai` |
| 内容站点根 | `/opt/cmsai-sites/{ai-wiki,autocar-wiki,fanc-wiki,resume}`；门户 `/opt/aiforworld` |
| 登记表 | `/opt/architecture/knowledge-space.yml` |
| 进程 | systemd `cmsai` → `npx next start -H 127.0.0.1 -p 3020` |
| 反代 | Nginx `www.aiforworld.cn`：`/api/agent/`、`/cmsai-health` → `127.0.0.1:3020` |
| 发布脚本 | [`deploy.sh`](../deploy.sh) + [`deploy/remote-setup.sh`](../deploy/remote-setup.sh) |
| Token 文件 | 服务器 `/root/cmsai-agent-token.txt`（与 `/opt/cmsai/.env` 中 `CMS_AGENT_TOKEN` 一致） |

### 对外连接

```text
Base     https://www.aiforworld.cn/api/agent/v1
Health   https://www.aiforworld.cn/cmsai-health
MCP      https://www.aiforworld.cn/api/agent/v1/mcp
Auth     Authorization: Bearer <CMS_AGENT_TOKEN>
Actor    可选头 X-CMS-Actor（如 cli:openclaw）
```

| 路径 | 说明 |
|---|---|
| `GET /api/agent/v1/manifest` | 命令清单 |
| `POST /api/agent/v1/commands/:name` | 执行命令；body = params + 可选 `confirm` / `markdown` / `demo` |
| `GET /api/agent/v1/jobs/:id` | 长任务状态 |
| `POST\|GET /api/agent/v1/mcp` | MCP Streamable HTTP |

示例：

```bash
export CMS_AGENT_TOKEN="$(ssh root@111.230.58.40 cat /root/cmsai-agent-token.txt)"
export BASE=https://www.aiforworld.cn

curl -sS -X POST -H "Authorization: Bearer $CMS_AGENT_TOKEN" \
  -H "Content-Type: application/json" -H "X-CMS-Actor: cli:openclaw" \
  -d '{"demo":true}' \
  "$BASE/api/agent/v1/commands/health"
```

写草稿：body 带 `confirm: true` 与内联 `markdown`。无 Token → 401；未配置 Token → 503。

再发布：本机执行 `bash CMSai/deploy.sh`。

## 后果

- 未配置 `CMS_AGENT_TOKEN` 时 Agent 入口不可用。
- 远程 upsert/validate 用内联 `markdown`，不依赖服务端本地 `--file`。
- 审计：HTTP/MCP → `logs/agent.log`；CLI → `logs/cli.log`。
- 后台管理 UI 仍仅本机/隧道可达；公网只开 Agent 路径。
- 门户可继续 `CMS_MOCK_MODE`；接真源时另配 `CMS_API_URL` + `CMS_API_TOKEN`（与 Agent Token 不同）。
