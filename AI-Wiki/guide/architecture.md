# AI For World Wiki 技术架构

## 数据流

```
CMS 导出 Markdown → content/
content/        →  Astro SSG               →  dist/
content/        →  build-geo.mjs           →  dist/llms.txt, api/*.json
dist/           →  pagefind                →  dist/pagefind/
dist/           →  deploy.sh rsync         →  腾讯云 Nginx
```

Vault 仅作为本机素材源，经 `cmsai vault import --site ai-wiki` 导入 CMS 审核后导出。`npm run sync` 是遗留对照，不参与 build。

## 技术栈

- Astro 7 + Content Collections (glob loader)
- Tailwind CSS 4
- Pagefind 站内搜索
- gray-matter 同步解析

## 路由

| 路径 | 说明 |
|:---|:---|
| `/` | Wiki Index |
| `/topics/ai-fundamentals/` | 三域入口 |
| `/concepts/{slug}/` | 概念页 |
| `/compare/{slug}/` | 对比页（GEO 优先） |
| `/guides/{slug}/` | 指南页 |
| `/search/` | Pagefind 搜索 |

## 环境变量

见 `.env.example`：`SITE_URL`、`DEPLOY_HOST`。`DOCUMENT_WIKI_ROOT` 仅本机显式导入使用。目录对应见工作区 `architecture/vault-map.json`。
