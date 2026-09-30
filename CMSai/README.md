# CMSai

Aiforworld、三 Wiki 与个人履历的多站内容后台。库为真源。门户运行时读公开 API；Wiki 与 personal 导出 Markdown 后走各站 `verify.sh`。

本地：`http://127.0.0.1:3020`  
默认账号：`admin` / `admin123`（见 `.env.example`）

```bash
cp .env.example .env.local
bash scripts/start.sh
bash scripts/verify.sh
bash scripts/stop.sh
```

文档：`guide/` · 决策：`ADR/`

## Agent 接入

OpenClaw / Hermes / Cursor 用 Bash 调 `cmsai`（stdout JSON）。说明：[SKILL.md](SKILL.md) · 命令注册表：[agent/manifest.json](agent/manifest.json) · 用法：[guide/CLI.md](guide/CLI.md)

```bash
npx tsx src/cli/index.ts health --format json --demo
npx tsx src/cli/index.ts schema show --site ai-wiki --format json
```

