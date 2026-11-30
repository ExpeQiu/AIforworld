# Fanc Wiki 技术架构

内容规划见 [content-plan.md](content-plan.md)，frontmatter 规范见 [content-schema.md](content-schema.md)，部署见 [deploy.md](deploy.md)。

## 定位

**独立财经站**：生产域名 https://fanc.aiforworld.cn ，对外发布宏观经济、资产定价与配置框架内容。

> 2026-11-30 老板指示：`fanc.aiforworld.cn` 作为独立的网站存在 —— 本仓库自建品牌与站点身份，不再是 OS-Wiki 的镜像。
> OS 完整站独立运行在 https://oswiki.aiforworld.cn（仓库 `OS-Wiki/`），两者是并列的两站。

以内容为中心的静态知识库，兼顾：人类阅读体验、搜索引擎索引、大模型可消费的结构化输出、后续批量扩展。

技术路线参考 `AI-Wiki` / `Autocar-Wiki`（同机静态站 + Let's Encrypt）。

## 技术栈

- Astro 7 + Astro Content Collections（glob loader）
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO 输出：`llms.txt`、`api/pages.json`、`api/profile.json`、`sitemap-index.xml`

## 数据流

```text
CMSai 权威库 fanc-wiki 站          发布真源（115 篇）
   ↓  export / cmsai_db_lockstep（content/ ←→ 权威库逐篇锁步）
Fanc-Wiki/content/               102 篇财经稿
   ↓  scripts/sync-os-content.sh（构建前执行，只动清单内 13 篇 OS 稿）
Fanc-Wiki/content/               最终 115 篇 = 102 财经 + 13 OS 托管
   ↓  lint:wiki
   ↓  astro build                -> dist/
   ↓  build-geo.mjs              -> dist/llms.txt, dist/api/*.json
   ↓  pagefind                   -> dist/pagefind/
   ↓  deploy.sh (rsync)          -> /opt/fanc-wiki/dist -> nginx(fanc.aiforworld.cn)
```

**财经稿（102 篇）**：编辑入口在 vault `PFwiki/Fanc-wiki/`，发布真源与一致性基线是 CMSai 权威库
`root@111.230.58.40:/opt/cmsai/prisma/storage/cmsai.db` 的 `fanc-wiki` 站；
`scripts/cmsai_db_lockstep.py verify fanc-wiki` 实测 **115/115、漂移 0**。

**OS 托管的 13 篇**：由 `scripts/sync-os-content.sh` 按 `scripts/.os-content-manifest` 从 `OS-Wiki/content` 精确同步，
并用 `scripts/filter_related_to_site.py` 把 `related` 裁剪到本站已有 slug。清单外内容一律不动 ——
整目录 `rsync --delete` 会删光 102 篇财经稿（2026-11-30 实测踩中）。

## 目录

```text
content/            # 构建镜像（勿手改：财经稿被锁步覆盖，OS 稿被清单同步覆盖）
  topics/           # 9 个域入口（5 财经 macro-* + 4 OS organization/strategy/talent/company）
  concepts/         # 概念与方法论（59）
  guides/           # 指南（7）
  assets/           # 资产与标的（19）
  compare/          # 对比（7）
  frameworks/       # 分析框架（1）
  playbooks/        # 可执行打法（2）
  people/           # 人物（1）
  threads/          # 跨页演进线索（4）
  glossary/         # 术语短页（6）
  cases/            # 案例（当前空）

guide/              # 本仓库文档（architecture / content-plan / content-schema / deploy）
scripts/            # lint / geo / build / 同步 / 启停脚本
src/                # Astro 站点代码
  components/
  layouts/
  lib/
  pages/
  content.config.ts # frontmatter schema 唯一真源
public/             # robots.txt / favicon 等静态资源
```

## 站点结构

```text
/                       首页
/topics/{slug}/         域入口（macro-growth / macro-inflation / macro-policy / macro-credit / macro-allocation + 4 个 OS 托管入口）
/concepts/{slug}/       概念页
/frameworks/{slug}/     框架页
/playbooks/{slug}/      打法页
/people/{slug}/         人物页
/threads/{slug}/        线索页
/glossary/{slug}/       术语页
/guides/{slug}/         指南页
/assets/{slug}/         资产页
/compare/{slug}/        对比页
/search/                Pagefind 站内搜索
```

## 搜索与 GEO

- Pagefind：纯静态、无后端
- GEO：`llms.txt` + `api/pages.json` + `api/profile.json`，供 AI 工具直接消费
- 域入口页是典型的问题式检索入口：
  - "经济增长的驱动力和周期位置怎么判断"
  - "通胀高企时资产怎么定价"
  - "货币与财政政策如何互相配合"
  - "信用利差与流动性怎么看"
  - "怎么在估值与风险之间做配置"

## 运维

- 每日管道：`~/.openclaw/agents/main/scripts/fanc-wiki-daily-publish.py publish`
  （同步源 `PFwiki/OS-wiki` 的 OS 托管稿；只本地 commit，不 push，不 deploy）
- 构建校验：`npm run verify`（lint → build → dist 产物检查）
- 上线：`bash deploy.sh`，需老板批准后由 PMO 手动执行
