# ADR-007 Agent Gateway（HTTP JSON + MCP）

- 状态：已采纳
- 日期：2026-11-07
- 关联：[ADR-005](ADR-005-同仓TS-CLI供Agent.md)、[ADR-004](ADR-004-门户读API.md)

## 背景

CMSai 部署在云服务器后，OpenClaw / Hermes / Codex 等需远程维护内容。ADR-005 的本机 Bash CLI 不足以覆盖无 SSH 或偏好 MCP 的客户端。门户公开 API（ADR-004）保持只读，不能兼做写入口。

## 决策

1. 抽出 `src/lib/agent/dispatch.ts`，CLI / HTTP / MCP 共用命令语义与 `agent/manifest.json`。
2. HTTP JSON：`/api/agent/v1/*`（manifest、commands、jobs、mcp），鉴权 `CMS_AGENT_TOKEN`（与 `CMS_API_TOKEN` 分离）。
3. MCP：`cmsai mcp`（stdio）与 `POST|GET /api/agent/v1/mcp`（Streamable HTTP，JSON 响应）。
4. 写操作远程须 `confirm: true`；`human_required` 默认禁止，除非 `CMS_AGENT_ALLOW_DESTRUCTIVE=true`；`vault-import` 标 `local_only`。
5. 长任务 `export-site-verify` 远程入队，返回 `jobId`；`GET /api/agent/v1/jobs/{id}` 查询。
6. CMSai 仍不对公网解析；经 SSH 隧道 / 内网 / 反代 TLS 访问。

## 理由

- 单一分发层避免 CLI 与网关双写。
- 分 token 防止门户读密钥被用于写内容。
- HTTP 与 MCP 覆盖 Bash Agent 与工具型 Agent。

## 后果

- 未配置 `CMS_AGENT_TOKEN` 时 Agent 入口 503。
- 远程 upsert/validate 用内联 `markdown`，不依赖服务端本地文件路径。
- 审计：HTTP/MCP → `logs/agent.log`；CLI → `logs/cli.log`。
