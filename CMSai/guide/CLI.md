# CMSai CLI

命令 `cmsai`。给本机脚本与 OpenClaw 等 Agent 用。库仍是真源，契约见 [SKILL.md](../SKILL.md) 与 [agent/manifest.json](../agent/manifest.json)。进程启停见工作区 [`bin/space`](../../guide/CLI.md)，不要用本命令管端口。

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
| `sites list` | 内容站点（门户、三 Wiki、个人履历 `resume`） |
| `space show` | 知识空间分层、六站与跨站桥 |
| `schema show --site` | 该站 frontmatter 字段 |
| `docs list/get/validate` | 只读 |
| `docs upsert --file` | 按集合 + slug 创建或更新。履历文件可从目录推断集合 |
| `docs publish/unpublish` | 改状态 |
| `docs delete --force` | 只删库 |
| `versions list/restore` | 版本 |
| `export` / `import` | 导出到仓 / 从仓导入。`export --include-draft` 为预览；`export --rollback` 回滚上一成功版本 |
| `check [--site]` | related 与 `.cms-manifest.json` 过期文件；有错误退出 2 |
| `vault map [--site]` | Obsidian 中文目录 ↔ CMS type ↔ Wiki `content/` |
| `vault import --site` | 从本机 Vault 导入 Wiki，默认 dry-run，`--apply` 写草稿，冲突需 `--overwrite` |
| `backup [--out]` | SQLite `.backup`、媒体与登记表 |
| `restore --from --target` | 恢复到隔离目录，拒绝覆盖业务根 |

全局：`--format json|table`（默认 json）、`--demo`、`--dry-run`（写入）、`-v/-q`、`--token`。

退出码：`0` 成功；`2` 校验；`3` 未找到；`4` token；`5` 导出/verify；其它 `1`。

## Agent

写文：先落 Markdown 文件，再 `docs upsert --file`。禁止交互。`export --verify` 用后台任务。删除不要自动跑。

`CMS_CLI_ACTOR` 写入审计；写操作追加 `logs/cli.log`。
