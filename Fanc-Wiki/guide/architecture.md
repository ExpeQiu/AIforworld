# Fanc Wiki 技术架构

内容规划见 [content-plan.md](content-plan.md)。

## 目标

参考 `Autocar-Wiki` 的实现方式，构建一个以内容为中心的静态知识库，兼顾：

- 人类阅读体验
- 搜索引擎索引
- 大模型可消费的结构化输出
- 后续批量扩展与长期维护

## 技术栈

- Astro 7
- Astro Content Collections
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO 输出：`llms.txt`、`api/pages.json`、`api/profile.json`

## 数据流

```text
CMS 导出 Markdown -> content/
content/   -> Astro SSG                -> dist/
content/   -> build-geo.mjs            -> dist/llms.txt, dist/api/*.json
dist/      -> pagefind                 -> dist/pagefind/
dist/      -> rsync / nginx / 静态托管 -> 线上站点
```

Obsidian 编译层：`Document/fanc-wiki/`（概念 / 资产 / 对比 / 指南 / 主题）。`cmsai vault import --site fanc-wiki`。映射见工作区 `architecture/vault-map.json`。

## 推荐目录

```text
content/
  assets/
  compare/
  concepts/
  glossary/
  guides/
  threads/
  topics/

guide/
  architecture.md
  content-plan.md
  content-schema.md

src/
  components/
  layouts/
  lib/
  pages/
  content.config.ts
```

## 站点结构

```text
/                         首页，研究专区 + 资产专区双入口
/topics/{slug}/           五大研究域入口
/concepts/{slug}/         概念页
/assets/{slug}/           资产页
/compare/{slug}/          对比页
/guides/{slug}/           指南页
/glossary/{slug}/         术语页
/threads/{slug}/          研究线索页
/search/                  站内搜索
```

## 与参考项目的关键差异

`Autocar-Wiki` 的“产品专区”在本项目中改造成“资产专区”，原因是投资主题更适合用资产与策略作为可导航对象：

- 品牌/车型 -> 大类资产/关键指数
- 技术域 -> 宏观研究域
- 技术产品 -> 代表性策略或重点指数专题

这样既保留了“知识网 + 对象页”的双区优势，也更符合宏观投资站点的阅读路径。

## 建议内容模型

### 页面类型

- `topic`：研究域入口页
- `concept`：核心概念页
- `asset`：资产页
- `compare`：对比页
- `guide`：指南页
- `thread`：研究线索页
- `glossary`：术语页

### 研究域

- `growth`
- `inflation`
- `policy`
- `credit`
- `allocation`

### 资产页分类

- `asset_class`：大类资产，如股票、债券、黄金
- `index`：关键指数，如标普 500、美债 10Y、中证红利
- `strategy`：策略页，如杠铃策略、全天候、风险平价

## 首页建议

首页延续参考项目的“双区入口”形式：

- 研究专区：五个研究域卡片，显示每域页数
- 资产专区：大类资产列表 + 关键指数列表 + 代表策略列表
- Threads：呈现跨主题的研究主线
- Concepts / Guides / Compare：保留索引能力

## 搜索与 GEO

建议保留参考项目的两项能力：

- Pagefind 搜索：适合静态站点，无需后端
- GEO 输出：沉淀为 `llms.txt` 与 JSON 清单，方便 AI 工具消费

宏观投资主题尤其适合 GEO，因为用户常以问题形式搜索：

- “降息为什么利好黄金”
- “收益率曲线倒挂意味着什么”
- “M2 增速和股市有什么关系”
- “股债再平衡什么时候有效”

## 实施建议

1. 第一阶段只迁技术骨架，不迁参考项目内容
2. 第二阶段先落 20-30 篇种子页，验证结构
3. 第三阶段补搜索、GEO、部署链路
4. 第四阶段再考虑自动化导入、批量校验与内容 lint
