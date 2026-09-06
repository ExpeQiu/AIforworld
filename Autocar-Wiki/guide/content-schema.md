# Frontmatter 规范

完整内容地图见 [content-plan.md](content-plan.md)。

## 必填字段

```yaml
title: "页面标题"
slug: "url-slug"
type: concept | product | compare | guide | thread | topic | glossary
domain: adas | battery | edrive | cockpit | safety
geo_publish: true
schema_type: TechArticle | FAQPage | HowTo
core_takeaway: "一句话核心结论"
last_updated: "2026-07-16"
related: [slug-a, slug-b]
```

### product 附加字段

```yaml
type: product
product_kind: brand | model | tech   # 品牌 | Top20 车型 | 域内具名技术产品
tech_tags: [adas, battery]           # 可选；车型/品牌的多域标签
brand_slug: brand-byd                # model 建议填写所属品牌
sales_rank_snapshot: "2026-06"       # model 建议填写榜单快照月
sources: ["tpd:竞品观察·比亚迪", "web:厂家官网"]  # 可选溯源
```

## 五大技术域

| domain | topic slug | 中文 | 专区 |
|:---|:---|:---|:---|
| adas | tech-adas | 智能驾驶 | 技术专区 |
| battery | tech-battery | 电池系统 | 技术专区 |
| edrive | tech-edrive | 电驱系统 | 技术专区 |
| cockpit | tech-cockpit | 智能座舱 | 技术专区 |
| safety | tech-safety | 安全设计 | 技术专区 |

**已废弃（勿再新增）**：`powertrain` / `intelligence` / `vehicle`。

## 专区与 type

| 专区 | type / kind |
|:---|:---|
| 技术专区 | topic、concept、glossary、compare、guide、thread；`product` + `product_kind: tech` |
| 产品专区 | `product` + `product_kind: brand` \| `model` |

## GEO / 互链检查

- [ ] `geo_publish: true`
- [ ] compare/guide 含 ≥3 FAQ + ≥1 表格
- [ ] `related` ≥3；品牌/车型/tech 产品至少含 **1 个 concept**
- [ ] 车型页含 `brand_slug`（或 related 含品牌 slug）
- [ ] 标题覆盖真实搜索 Query
- [ ] 无未公开规格臆测、无导购软文

## 旧三域映射（迁移用）

| 旧 | 新 |
|:---|:---|
| powertrain | battery 或 edrive |
| intelligence | adas 或 cockpit |
| vehicle | safety |
