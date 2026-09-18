# 内容计划（AI For World Wiki）

> 编辑真源：CMSai。Vault 仅作本机素材，经 CMS 导入审核后导出到 `AI-Wiki/content/`。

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

机器可读映射：工作区 `architecture/vault-map.json`。`cmsai vault map --site ai-wiki`。

**不同步**：`来源摘要/`、`人物/`、各目录 `index.md`。

## 三域（domain）

| domain | 回答 | 入口 topic |
|:---|:---|:---|
| `fundamentals` | 这个词/范式是什么？ | `/topics/ai-fundamentals/` |
| `products` | 这个工具值不值得用？ | `/topics/ai-products/` |
| `enterprise` | 企业里 AI 怎么落地？ | `/topics/ai-enterprise/` |

## 导入规则

1. 仅 `geo_publish: true` 且 `confidence != low` 的页可进入对照清单
2. `slug` 优先 frontmatter，其次 `scripts/slug-map.json`，再次文件名派生
3. 同 slug：内容相同则跳过；已由 CMS 管理或非本 Vault 清单的文件视为冲突，需 `--overwrite`
4. 删除：仅 `--prune` 且目标在上一份 `.vault-manifest.json` 中
5. Wikilink `[[名称]]` 经 `transform-markdown.mjs` 转为 `/{folder}/{slug}/`

## 命令

```bash
cmsai vault import --site ai-wiki              # dry-run
cmsai vault import --site ai-wiki --apply      # 写 CMS 草稿
cmsai export --site ai-wiki
bash verify.sh
npm run sync            # 遗留对照，不纳入构建
```
