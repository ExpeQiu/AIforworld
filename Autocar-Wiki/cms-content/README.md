# cms-content — 发布前内容区 (git 版本化)

**内容版本**: `content-b928619eb549be06` (CMSai 导出版本)
**导出时间**: normalized-by-content-hash
**来源**: CMSai (SQLite `CMSai/storage/cmsai.db`) · site `autocar-wiki`
**导入命令**: `cmsai vault import --site autocar-wiki --apply`
**导出命令**: `cmsai export --site autocar-wiki --include-draft`

## 用途

这是**发布前**的内容快照。CMS 里这些文档状态为 `DRAFT`，
**未经审核不得直接上线**（发布由另一个 agent 负责，它应从本目录取料）。

## 版本管理

- 每次导入导出 → 一个 commit + 一个 tag: `cms-content/YYYY-MM-DD-HHMM`
- 回滚: `git checkout cms-content/<tag> -- Autocar-Wiki/cms-content/`

## 与其他目录的关系

| 目录 | 角色 | git |
|---|---|---|
| `content/` | 正式发布内容 (PUBLISHED) | ✅ 跟踪 |
| `.cms-preview/` | CMSai 导出暂存 (gitignored) | ❌ |
| `.cms-staging/` | CMSai 导出中转 (gitignored) | ❌ |
| `cms-content/` | **发布前内容区 (本目录, DRAFT)** | ✅ 跟踪 |
| `.cms-releases/` | CMSai 版本快照 | ✅ 跟踪 |

## 注意

- `Autocar-Wiki/` 在 exFAT 外置盘, 会产生 `._*` AppleDouble 文件 → 已在 `.gitignore` 排除
- 本目录只含真实 `.md` + `.cms-manifest.json`
- README 时间戳取自 manifest version; 幂等判定只看 `files` 段哈希 (忽略 createdAt)
