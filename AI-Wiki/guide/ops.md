# 运营闭环

## 月度 GEO 验证

```bash
npm run geo:check
```

在 Perplexity / ChatGPT 抽检 Top Query 是否引用 aiwiki.aiforworld.cn。

## 内容扩展路线（→ 50 页）

| 域 | 下一批 |
|:---|:---|
| fundamentals | Context Engineering、Agent Memory |
| products | Codex、AI 对话三巨头对比 |
| enterprise | 企业 AI 知识库指南、企业智能体全景 |

## 公开范围治理（2026-07-20）

以下页 `geo_publish: false`（库内保留，不同步）：`第一性思维`、`产品思维`、`品牌`。  
`品牌` 的 AI 要点已并入 `GEO战略`。

## 河流层内链规范

公众号文章底部添加：

```
延伸阅读 → https://aiwiki.aiforworld.cn/concepts/{slug}/
```

每篇新文 frontmatter 记录 `knowledge_activation: [slug-list]`。

## 内容发布

CMS 导出后：

```bash
bash verify.sh && bash deploy.sh
```

Vault 对照（遗留，不纳入构建；正式导入走 cmsai）：

```bash
cmsai vault import --site ai-wiki
npm run sync            # 仅预览仓内 content 与 Vault 差异
```
