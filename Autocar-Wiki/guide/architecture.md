# Autocar Wiki 技术架构

内容规划见 [content-plan.md](content-plan.md)。

## 同机站群

```
www.aiforworld.cn          → 总站入口（独立站点）
wiki.aiforworld.cn         → 技术 Wiki（独立站点）
autocar.aiforworld.cn      → 本站 Autocar Wiki
         ↓
   111.230.58.40 Nginx server_name 分流
```

## 数据流

```
content/   →  Astro SSG               →  dist/
content/   →  build-geo.mjs           →  dist/llms.txt, api/*.json
dist/      →  pagefind                →  dist/pagefind/
dist/      →  deploy.sh rsync         →  /opt/autocar-wiki/dist
```

正式导入：`cmsai vault import --site autocar-wiki`。编译层 Vault 为 `Document/autocar-wiki/`（中文目录与 AI Wiki 相同：概念 / 产品 / 对比 / 指南 / 主题）。`npm run sync` 仅为遗留对照，默认 dry-run。TPD-RAG-wiki 只作人工挖掘，禁止自动 sync。映射见工作区 `architecture/vault-map.json`。

## 技术栈

- Astro 7 + Content Collections (glob loader)
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO：`llms.txt` / `api/profile.json` / `api/pages.json`

## 内容框架（目标）

| 专区 | 组织 | 说明 |
|:---|:---|:---|
| 产品专区 | 品牌 + Top20 车型 | `product_kind: brand \| model` |
| 技术专区 | 五大技术域 | adas / battery / edrive / cockpit / safety |

| 路径 | 说明 |
|:---|:---|
| `/` | Wiki Index（产品 \| 技术双入口） |
| `/topics/tech-*/` | 五域入口 |
| `/concepts/{slug}/` | 概念页（互链枢纽） |
| `/products/{slug}/` | 品牌 / 车型 / 域内 tech 产品 |
| `/guides/` `/glossary/` `/compare/` | 指南 / 术语 / 对比 |
| `/search/` | Pagefind 搜索 |

> **现状**：线上种子仍使用旧三域 topic（`nev-*`）。按 content-plan 编码实施时迁移至五域；旧 URL 做 301。

## 环境变量

见 `.env.example`：`SITE_URL`、`DEPLOY_HOST`、`DEPLOY_PATH`
