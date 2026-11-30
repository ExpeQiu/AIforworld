# Fanc Wiki

对外发布 **OS-Wiki（组织 / 战略 / 人才 / 企业）** 内容的站点仓库。生产域名：https://oswiki.aiforworld.cn

> 2026-11-13 老板指示：本仓库内容由原财经稿整体替换为 OS 内容（四域）。替换前的财经内容与 CMSai 侧遗留见文末「已知遗留」。

## 内容真源链路

```
PFwiki/OS-wiki/            (vault 真源，编辑入口)
   ↓  os-wiki 每日管道
OS-Wiki/content/           (内容真源副本)
   ↓  Fanc-Wiki/scripts/sync-os-content.sh（构建前执行）
Fanc-Wiki/content/         (本仓库构建镜像)
   ↓  npm run build
dist/                      → deploy.sh rsync → /opt/os-wiki/dist
```

- `scripts/sync-os-content.sh`：构建前把 `OS-Wiki/content` rsync --delete 到本仓库 `content/`，
  保证每次构建都发布 OS 内容，不会被其它流程写回旧稿。
- **不要在本仓库手改 `content/`**：会被构建前的同步覆盖。要改内容请改 `OS-Wiki/content` 或 vault。

## 四大主题域

| domain | 含义 | 域入口 |
|:---|:---|:---|
| `organization` | 组织：设计、运行与变革 | `/topics/organization/` |
| `strategy` | 战略：选择、解码与落地 | `/topics/strategy/` |
| `talent` | 人才：选、育、用、留 | `/topics/talent/` |
| `company` | 企业：治理、案例与经营 | `/topics/company/` |

`type: topic` 仅允许这四个域入口 slug；其它主题用 `concept` / `framework` / `playbook` / `case` / `person` / `thread` / `glossary`。

## 技术栈

- Astro 7 + Content Collections（glob loader）
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO 输出：`llms.txt`、`api/pages.json`、`api/profile.json`、`sitemap-index.xml`

## 常用命令

| 命令 | 作用 |
|:---|:---|
| `npm run lint:wiki` | frontmatter / 目录归属 / 内链校验 |
| `npm run build` | 同步 OS 内容 → lint → astro → geo → search |
| `npm run verify` | lint + build + dist 产物存在性校验 |
| `npm run sync:os` | 只同步内容，不构建 |
| `bash deploy.sh` | 备份远端 dist → rsync → 修正权限 |

## 每日管道

`~/.openclaw/agents/main/scripts/fanc-wiki-daily-publish.py publish`

- 同步源已从 `PFwiki/Fanc-wiki`（财经）切到 `PFwiki/OS-wiki`，domain 映射改为 OS 四域（2026-11-14）。
- 只做本地 commit（不 push），不做 deploy。
- **DB 锁步当前显式跳过**：CMSai 侧 `fanc-wiki` 站点 schema 仍是财经域（growth/inflation/…），
  OS 域过不了 `parseFrontmatter` 校验，强行 import 会中途抛错。

## 上线边界

🚫 老板 2026-10-25 指示：自动管道只做到「本地构建 + 待发布清单」，**不执行** deploy.sh / rsync / ssh / git push。
上线须老板明确批准后由 PMO 手动执行 `fanc-wiki-daily-publish.py deploy --confirm-publish`。

## 文档

- `guide/content-plan.md`：信息架构与写作规则
- `guide/content-schema.md`：frontmatter 规范
- `guide/architecture.md`：技术架构与构建链路
- `guide/deploy.md`：腾讯云部署

## 已知遗留（待老板决策）

1. **CMSai 站点 `fanc-wiki`** 仍有 102 篇财经旧稿（schema 仍是财经域），OS 四篇未入库。
   对齐需改 `CMSai/src/lib/schema/registry.ts` 的 fanc-wiki domains + 处理旧稿去留 → 代码 + DB 变更，需批准。
2. 本仓库 `guide/` 与本文件的历史版本描述的是财经站，已随本次内容替换更新。
