---
name: space
description: 知识空间工作区 CLI，启停六站、健康检查与验收。内容读写请用 cmsai。
version: 0.1.0
metadata:
  cli_command: space
  requires_install: false
  agent_safe_commands:
    - status
    - sites
    - show
    - verify
  human_required_commands: []
---

# space

工作区 Bash CLI。stdout 为 JSON，日志在 stderr。不管内容库。

```bash
bin/space --help
bin/space sites --format json
bin/space show --format json
bin/space status --format json
bin/space verify --format json
```

- 退出码：0 成功 / 2 参数或登记表 / 3 未知站点 / 5 verify / 其它 1
- `status` 未健康：`ok=false` 且非 0
- `start` / `stop` 为 write_with_confirm；先 `--dry-run`
- `verify --full` 为 background_only，禁止前台死等
- 内容命令走 `cmsai`（含 `check` / `vault import` / `backup`），不要在 `space` 里透传

兼容：`bash scripts/start.sh` 等于 `bin/space start`。
