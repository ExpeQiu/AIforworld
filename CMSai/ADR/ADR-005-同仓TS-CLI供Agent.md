# ADR-005 同仓 TypeScript CLI 供 Agent 调用

- 状态：已采纳
- 日期：2026-08-16

## 背景

CMSai 是 Web 内容后台（ADR-001）。需要让 OpenClaw / Hermes / Cursor 用 Bash 驱动查文、校验、写入与导出，且不另起 Python 仓、不先做写 HTTP API。

## 决策

在本仓增加 `cmsai` CLI（`src/cli/`，`tsx` 启动）。文档写入抽到无会话的 `src/lib/services/documents.ts`，后台 Server Action 只补会话后转调。接入文件按 15CLI §15：`SKILL.md` + `agent/manifest.json`。

## 理由

1. 复用 Prisma、schema 注册表、导入导出，避免双语言双写。
2. OpenClaw 的业务接入点是 Bash，不是 `cliBackends`。
3. 公开 API 仍只读（ADR-004）；CLI 本机直连库。

## 后果

- 日志必须走 stderr，以免污染 JSON stdout。
- 审计 `actor` 为 `CMS_CLI_ACTOR`（默认 `cli:local`）。
- 删除标 `agent_safe: false`；`export --verify` 标 `background_only`。
- 不自动 git commit / deploy（ADR-002）。
- CLI 是适配器之一：命令实现在 `src/lib/agent/dispatch.ts`；云上 HTTP/MCP 见 [ADR-007](ADR-007-Agent-Gateway-HTTP-MCP.md)。
