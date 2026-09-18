# Frontmatter 规范

公开页必填字段：

```yaml
title: "页面标题"
slug: "url-slug"
type: concept | product | compare | guide | thread | topic | glossary
domain: fundamentals | products | enterprise
geo_publish: true
schema_type: TechArticle | FAQPage | HowTo
core_takeaway: "一句话核心结论"
last_updated: "2026-07-01"
related: [slug-a, slug-b, slug-c]
```

## 类型与目录映射

| type | Document 目录 | content/ 目录 |
|:---|:---|:---|
| topic / thread | 主题/ | topics/ 或 threads/ |
| concept / glossary | 概念/ | concepts/ 或 glossary/ |
| product | 产品/ | products/ |
| compare | 对比/ | compare/ |
| guide | 指南/ | guides/ |

详见 [content-plan.md](./content-plan.md)。机器可读：工作区 `architecture/vault-map.json`。

## GEO 发布检查

- [ ] `geo_publish: true`
- [ ] compare/guide 含 ≥3 FAQ + ≥1 表格
- [ ] `related` ≥3 或正文内链 ≥3
- [ ] 标题覆盖真实搜索 Query
- [ ] 来源摘要 / 人物 永不 sync
