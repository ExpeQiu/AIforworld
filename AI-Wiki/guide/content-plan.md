# 内容计划（AI For World Wiki）

> 源真源：Obsidian Document wiki  
> 路径：`Document/wiki/` → sync → `AI-Wiki/content/`

## 信息架构

| URL 分区 | Document 目录 | type | 说明 |
|:---|:---|:---|:---|
| `/topics/` | `主题/` | `topic` | 三域入口：ai-fundamentals / ai-products / ai-enterprise |
| `/threads/` | `主题/` | `thread` | 跨页演进线索（成熟度、工程三部曲、Physical AI 等） |
| `/concepts/` | `概念/` | `concept` | 范式与方法论 |
| `/glossary/` | `概念/` | `glossary` | 术语短页 |
| `/products/` | `产品/` | `product` | 产品实体 |
| `/compare/` | `对比/` | `compare` | 选型对比（FAQ≥3 + 表格） |
| `/guides/` | `指南/` | `guide` | HowTo 指南（FAQ≥3 + 表格） |

**不同步**：`来源摘要/`、`人物/`、各目录 `index.md`。

## 三域（domain）

| domain | 回答 | 入口 topic |
|:---|:---|:---|
| `fundamentals` | 这个词/范式是什么？ | `/topics/ai-fundamentals/` |
| `products` | 这个工具值不值得用？ | `/topics/ai-products/` |
| `enterprise` | 企业里 AI 怎么落地？ | `/topics/ai-enterprise/` |

## 同步规则

1. 仅 `geo_publish: true` 且 `confidence != low` 的页进入 `content/`
2. `slug` 优先 frontmatter，其次 `scripts/slug-map.json`，再次文件名派生
3. Wikilink `[[名称]]` 经 `transform-markdown.mjs` 转为 `/{folder}/{slug}/`，folder 由页 type 决定（`TYPE_TO_FOLDER`）
4. `主题/` 默认 type 为 `thread`；三域入口必须显式写 `type: topic`
5. 公开页必填：`title, slug, type, domain, core_takeaway, last_updated`；`related` ≥3

## 命令

```bash
cd "/Volumes/Lexar/git/02 POC/AI-Wiki"
npm run sync
bash verify.sh
```
