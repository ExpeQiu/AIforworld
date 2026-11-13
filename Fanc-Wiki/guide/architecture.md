# Fanc Wiki 技术架构

内容规划见 [content-plan.md](content-plan.md)，frontmatter 规范见 [content-schema.md](content-schema.md)。

## 定位

以内容为中心的静态知识库，兼顾：人类阅读体验、搜索引擎索引、大模型可消费的结构化输出、后续批量扩展。

技术路线参考 `AI-Wiki` / `Autocar-Wiki`（同机静态站 + Let's Encrypt）。

## 技术栈

- Astro 7 + Astro Content Collections（glob loader）
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO 输出：`llms.txt`、`api/pages.json`、`api/profile.json`、`sitemap-index.xml`

## 数据流

```text
PFwiki/OS-wiki/                  vault 真源（编辑入口）
   ↓  os-wiki 每日管道
OS-Wiki/content/                 内容真源副本
   ↓  scripts/sync-os-content.sh（构建前执行，rsync --delete）
Fanc-Wiki/content/               本仓库构建镜像
   ↓  lint:wiki
   ↓  astro build                -> dist/
   ↓  build-geo.mjs              -> dist/llms.txt, dist/api/*.json
   ↓  pagefind                   -> dist/pagefind/
   ↓  deploy.sh (rsync)          -> /opt/fanc-wiki/dist -> nginx
```

**不直接消费 CMSai 导出**：CMSai 侧 `fanc-wiki` 站点的 schema 仍是财经域（growth/inflation/…），
与本站 OS 四域不兼容；OS 内容目前不入 CMSai，待该站点 schema 对齐后再评估。

## 目录

```text
content/            # 构建镜像（勿手改，会被 sync-os-content.sh 覆盖）
  topics/           # 四个域入口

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
/topics/{slug}/         四域入口（organization / strategy / talent / company）
/concepts/{slug}/       概念页
/frameworks/{slug}/     框架页
/playbooks/{slug}/      打法页
/cases/{slug}/          案例页
/people/{slug}/         人物页
/threads/{slug}/        线索页
/glossary/{slug}/       术语页
/search/                Pagefind 站内搜索
```

## 搜索与 GEO

- Pagefind：纯静态、无后端
- GEO：`llms.txt` + `api/pages.json` + `api/profile.json`，供 AI 工具直接消费
- 域入口页是典型的问题式检索入口：
  - "组织架构怎么设计才不失控"
  - "战略解码落地为什么总卡在中间层"
  - "关键人才怎么识别和留住"
  - "看一家企业该看哪些治理结构"

## 运维

- 每日管道：`~/.openclaw/agents/main/scripts/fanc-wiki-daily-publish.py publish`
  （同步源 `PFwiki/OS-wiki`，只本地 commit，不 push，不 deploy）
- 构建校验：`npm run verify`（lint → build → dist 产物检查）
- 上线：`bash deploy.sh`，需老板批准后由 PMO 手动执行
