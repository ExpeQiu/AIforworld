# Fanc Wiki

对外发布 **财经（宏观 / 资产定价 / 配置）** 内容的独立站点仓库。生产域名：https://fanc.aiforworld.cn

> 2026-11-30 老板指示：**fanc.aiforworld.cn 作为独立的网站存在** —— 本仓库自建品牌与站点身份，不再是 OS-Wiki 的镜像。
> 本站内容 = 102 篇财经稿 + 13 篇由 `sync-os-content.sh` 托管的 OS 内容；OS 完整站独立运行在 https://oswiki.aiforworld.cn。

## 内容真源链路

```
PFwiki/OS-wiki/            (vault 真源，编辑入口)
   ↓  os-wiki 每日管道
OS-Wiki/content/           (内容真源副本)
   ↓  Fanc-Wiki/scripts/sync-os-content.sh（构建前执行）
Fanc-Wiki/content/         (本仓库构建镜像)
   ↓  npm run build
dist/                      → deploy.sh rsync → /opt/fanc-wiki/dist
```

- `scripts/sync-os-content.sh`：构建前把清单内 13 篇 OS 内容从 `OS-Wiki/content` 同步到本仓库 `content/`，
  并裁剪 `related` 到本站已有 slug；清单外的财经稿完全不动。
- **不要在本仓库手改 `content/`**：会被构建前的同步覆盖。要改财经稿请改 CMSai 权威库；要改 OS 托管稿请改 `OS-Wiki/content`。

## 五大财经域（本站身份）

| domain | 含义 | 域入口 |
|:---|:---|:---|
| `growth` | 经济增长与周期 | `/topics/macro-growth/` |
| `inflation` | 通胀与商品 | `/topics/macro-inflation/` |
| `policy` | 货币与财政政策 | `/topics/macro-policy/` |
| `credit` | 利率、信用与流动性 | `/topics/macro-credit/` |
| `allocation` | 估值与资产配置 | `/topics/macro-allocation/` |

另有 13 篇 OS 托管内容（`organization` / `strategy` / `talent` / `company` 四域），随本站同步发布，
但其完整站点在 https://oswiki.aiforworld.cn。

`type: topic` 仅允许上述九个域入口 slug；其它主题用 `concept` / `framework` / `playbook` / `asset` / `guide` / `compare` / `thread` / `glossary`。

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

- 同步源为 `PFwiki/Fanc-wiki`（财经），domain 映射为 growth/inflation/policy/credit/allocation/industry。
- 只做本地 commit（不 push），不做 deploy。
- **DB 锁步**：CMSai 侧 `fanc-wiki` 站点 schema 即财经域，与本站一致，锁步可正常执行。

## 上线边界

🚫 老板 2026-10-25 指示：自动管道只做到「本地构建 + 待发布清单」，**不执行** deploy.sh / rsync / ssh / git push。
上线须老板明确批准后由 PMO 手动执行 `fanc-wiki-daily-publish.py deploy --confirm-publish`。

## 文档

- `guide/content-plan.md`：信息架构与写作规则
- `guide/content-schema.md`：frontmatter 规范
- `guide/architecture.md`：技术架构与构建链路
- `guide/deploy.md`：腾讯云部署

## 已知遗留（待老板决策）

1. **13 篇 OS 托管内容** 仍在本仓库 `content/` 内同步发布。是否从本站移除、只保留在 oswiki.aiforworld.cn，
   需老板决策（涉及 CMSai 库内 `fanc-wiki` 文档归属）。
2. 本仓库 `guide/` 与本文件的历史版本描述的是 OS 镜像站，已随 2026-11-30「Fanc 独立站点」指示更新。
