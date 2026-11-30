# Frontmatter 规范

内容地图见 [content-plan.md](content-plan.md)。

## 必填字段

```yaml
title: "页面标题"
slug: "url-slug"
type: topic | concept | framework | playbook | case | person | thread | glossary
domain: growth | inflation | policy | credit | allocation | industry | organization | strategy | talent | company
geo_publish: true
schema_type: Article | FAQPage | HowTo
core_takeaway: "一句话核心结论"
last_updated: "2026-11-13"
related: [slug-a, slug-b, slug-c]
```

校验入口：`npm run lint:wiki`（`scripts/wiki-lint.mjs`）。
schema 唯一真源：`src/content.config.ts`（Astro Content Collections zod schema）。

## 四大主题域

| domain | topic slug | 中文 |
|:---|:---|:---|
| `organization` | `organization` | 组织：设计、运行与变革 |
| `strategy` | `strategy` | 战略：选择、解码与落地 |
| `talent` | `talent` | 人才：选、育、用、留 |
| `company` | `company` | 企业：治理、案例与经营 |

## type 与目录

| type | content/ 目录 | 用途 |
|:---|:---|:---|
| `topic` | `topics/` | 域入口页（**仅限**上述四个 slug） |
| `concept` | `concepts/` | 概念与方法论 |
| `framework` | `frameworks/` | 分析框架 |
| `playbook` | `playbooks/` | 可执行打法 |
| `case` | `cases/` | 案例拆解 |
| `person` | `people/` | 人物 |
| `thread` | `threads/` | 跨页演进线索 |
| `glossary` | `glossary/` | 术语短页 |

## 互链要求

- `related` 至少 1 条；正文内链至少 1 条（两者满足其一）
- `related` 里的 slug 必须真实存在，否则 lint 告警
- `compare` / `guide` / `framework` / `playbook` 需 ≥3 FAQ + ≥1 表格
- `type: topic` 的 slug 不在四个域入口内 → lint 直接报错

## 写作约束

- 结论先行，但必须给出适用条件与失效边界
- 明确时间边界，避免写成"永久有效"的结论
- 优先使用公开可复核来源（写入 `sources:`）
- 解释机制而非给结论清单；不做短线喊单
- 组织 / 战略 / 人才 / 企业四域的联动要显式写出（related 交叉引用）

## 示例（域入口页）

```yaml
title: "组织：设计、运行与变革"
slug: "organization"
type: topic
domain: organization
geo_publish: true
schema_type: Article
core_takeaway: "组织不是架构图，是决策权、信息流与激励的耦合体"
last_updated: "2026-11-13"
related: [strategy, talent, company]
```
