# Frontmatter 规范

完整内容地图见 [content-plan.md](content-plan.md)。

## 必填字段

```yaml
title: "页面标题"
slug: "url-slug"
type: topic | concept | asset | compare | guide | thread | glossary
domain: growth | inflation | policy | credit | allocation
geo_publish: true
schema_type: Article | FAQPage | HowTo
core_takeaway: "一句话核心结论"
last_updated: "2026-08-09"
related: [slug-a, slug-b, slug-c]
```

## asset 附加字段

```yaml
type: asset
asset_kind: asset_class | index | strategy
asset_tags: [equity, bond, gold, usd]
region: cn | us | global
benchmark: "CSI 300"
sources: ["web:央行官网", "web:FRED"]
```

## 五大研究域

| domain | topic slug | 中文 |
|:---|:---|:---|
| `growth` | `macro-growth` | 经济增长与周期 |
| `inflation` | `macro-inflation` | 通胀与商品 |
| `policy` | `macro-policy` | 货币与财政政策 |
| `credit` | `macro-credit` | 利率、信用与流动性 |
| `allocation` | `macro-allocation` | 估值与资产配置 |

## 专区与 type

| 专区 | type |
|:---|:---|
| 研究专区 | `topic`、`concept`、`compare`、`guide`、`thread`、`glossary` |
| 资产专区 | `asset` |

## 互链要求

- `related` 至少 3 条
- `asset` 页面至少关联 1 个概念页
- `compare` 与 `guide` 建议至少包含 1 个表格
- 含 FAQ 的页面使用 `## FAQ` 与 `### 问题` 结构
- 首页与 topic 页必须同时指向研究页和资产页，避免内容割裂

## 写作约束

- 优先解释机制，不做短线荐股或交易喊单
- 明确时间边界，避免写成“永久有效”的结论
- 对政策、数据、估值口径标明日期
- 优先使用公开可复核来源
- 结论先行，但必须给出适用条件与失效边界

## 资产页建议模板

```yaml
title: "黄金"
slug: "gold"
type: asset
domain: allocation
asset_kind: asset_class
asset_tags: [gold, inflation, usd, real-rate]
region: global
schema_type: Article
geo_publish: true
core_takeaway: "黄金更接近对实际利率、美元方向与风险偏好的综合定价。"
last_updated: "2026-08-09"
related: [real-interest-rate, usd-liquidity, inflation-expectation]
sources: ["web:World Gold Council", "web:FRED"]
```
