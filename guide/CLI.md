# 知识空间 CLI

两套入口，不要混用。

| 入口 | 职责 |
|---|---|
| `bin/space` | 启停、健康、验收、日志、列站 |
| `cmsai` | 读写库、schema、导入导出、Vault 导入、内容校验、库与媒体备份恢复。见 [CMSai/guide/CLI.md](../CMSai/guide/CLI.md) |

```bash
bin/space start
bin/space start --site resume
bin/space start --layer wiki
bin/space status
bin/space verify
bin/space stop
```

根目录 `scripts/{start,stop,verify}.sh` 转发到 `bin/space`。旧参数 `--resume` / `--wikis` 仍可用。备份：`cmsai backup`（或 `bash scripts/backup-space.sh`）；恢复到隔离目录：`cmsai restore --from <dir>`。

## space 命令

| 命令 | 说明 |
|---|---|
| `start [--site] [--layer] [--all] [--dry-run]` | 默认 ops+portal（:3020 + :3010） |
| `stop [--site] [--layer] [--all] [--dry-run]` | 默认停全部已登记站 |
| `status [--site]` | curl `local_url`，未健康则非 0 |
| `verify [--site] [--full]` | 默认 isolated：登记表、Wiki 构建门禁、跨站链接、CMS 单测（不改业务库）、`cmsai check`。跳过项写入 `skipped`。跨站检查只核对本地文件，目标站没有内容时记为未验证，不代表线上可访问。`--full` 为发布验收：未验证视为失败，并跑各站 verify |
| `logs --site [--tail N]` | 各站日志路径 |
| `sites` / `show` | 列站 / 打印登记表 |

全局：`--format json|table`（默认 json）、`-v` / `-q`。禁止交互。

stdout 为 `{ "ok", "command", "data" }`；日志在 stderr 与 `logs/space-*.log`。

退出码：`0` 成功；`2` 参数/登记表；`3` 未知站点；`5` verify 失败；其它 `1`。

调度真源：[architecture/knowledge-space.yml](../architecture/knowledge-space.yml)。不写库、不 deploy、不 git commit。
