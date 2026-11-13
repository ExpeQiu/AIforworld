# 内容计划（Fanc Wiki · OS 内容）

## 定位

组织 → 战略 → 人才 → 企业 四域静态知识库。既要人读得懂，也要搜索/大模型能结构化消费。

## 内容真源

```
PFwiki/OS-wiki/  →  OS-Wiki/content/  →  Fanc-Wiki/content/（构建前同步）  →  dist/
```

编辑在 vault `PFwiki/OS-wiki/` 或 `OS-Wiki/content/` 进行；Fanc-Wiki 仓库的 `content/` 是构建镜像，会被覆盖。

## 信息架构

| 目录 | type | 说明 |
|:---|:---|:---|
| `content/topics/` | `topic` | 四个域入口，每域一篇 |
| `content/concepts/` | `concept` | 概念与方法论 |
| `content/frameworks/` | `framework` | 分析框架 |
| `content/playbooks/` | `playbook` | 可执行打法 |
| `content/cases/` | `case` | 案例拆解 |
| `content/people/` | `person` | 人物 |
| `content/threads/` | `thread` | 跨页演进线索 |
| `content/glossary/` | `glossary` | 术语短页 |

当前已发布 4 篇域入口：`organization` / `strategy` / `talent` / `company`，其余目录待扩充。

## 四域与入口

| domain | 回答 | 域入口 |
|:---|:---|:---|
| `organization` | 组织的决策权、信息流与激励怎么设计？ | `/topics/organization/` |
| `strategy` | 战略的本质是取舍，如何选择与解码落地？ | `/topics/strategy/` |
| `talent` | 能力供给如何匹配战略节奏？ | `/topics/talent/` |
| `company` | 从治理与组织能力看企业，而非单点打法？ | `/topics/company/` |

## 写作与校验规则

1. 必填 frontmatter：`title` / `slug` / `type` / `domain` / `core_takeaway` / `last_updated`。
2. `type: topic` 只允许四个域入口 slug；非域主题请改用 `concept` / `framework` 等。
3. `type` 为 `compare` / `guide` / `framework` / `playbook` 时需 ≥3 FAQ + ≥1 表格。
4. 每篇至少 1 个正文内链，或 `related` 至少 1 项；`related` 必须指向已存在的 slug。
5. 文件必须放在与 `type` 对应的目录（见上表），否则 lint 告警。
6. `geo_publish: true` 才对外发布；`schema_type` 默认 `Article`（可用 `FAQPage` / `HowTo`）。

## 命令

```bash
npm run lint:wiki   # 内容校验
npm run build       # 同步 + 校验 + 构建
npm run verify      # 校验 + 构建 + 产物检查
```
