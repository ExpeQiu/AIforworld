# AI For World Wiki 技术架构

## 数据流

```
Document/wiki/  →  sync-from-document.mjs  →  content/
content/        →  Astro SSG               →  dist/
content/        →  build-geo.mjs           →  dist/llms.txt, api/*.json
dist/           →  pagefind                →  dist/pagefind/
dist/           →  deploy.sh rsync         →  腾讯云 Nginx
```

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

见 `.env.example`：`DOCUMENT_WIKI_ROOT`、`SITE_URL`、`DEPLOY_HOST`
