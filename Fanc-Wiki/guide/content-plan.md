# 内容计划（Fanc Wiki · 财经站）

## 定位

**宏观经济、资产定价与配置框架**的独立财经站（https://fanc.aiforworld.cn）。
既让人读得懂，也让搜索 / 大模型能结构化消费。

本站内容 = **102 篇财经稿** + **13 篇 OS 托管稿**（由 `scripts/sync-os-content.sh` 按清单同步），
与 CMSai 权威库 `fanc-wiki` 站逐篇锁步（实测 115/115、漂移 0）。

## 内容真源

```text
财经稿：PFwiki/Fanc-wiki/（vault 编辑入口）
        ⇅ 锁步
        CMSai 权威库 fanc-wiki 站  →  Fanc-Wiki/content/  →  dist/

OS 托管稿：PFwiki/OS-wiki/ → OS-Wiki/content/ → scripts/sync-os-content.sh
            （清单内 13 篇 + related 裁剪）→ Fanc-Wiki/content/ → dist/
```

- 改财经稿：改 vault `PFwiki/Fanc-wiki/` 或 CMSai 权威库，**不要**手改本仓库 `content/`。
- 改 OS 托管稿：改 `OS-Wiki/content/`，清单与裁剪规则见 `scripts/sync-os-content.sh` 头部注释。
- `Fanc-Wiki/content/` 是构建镜像，会被同步覆盖。

## 信息架构

| 目录 | type | 说明 | 数量 |
|:---|:---|:---|:---|
| `content/topics/` | `topic` | 域入口，每域一篇 | 9 |
| `content/concepts/` | `concept` | 概念与方法论 | 59 |
| `content/guides/` | `guide` | 指南 | 7 |
| `content/assets/` | `asset` | 资产与标的 | 19 |
| `content/compare/` | `compare` | 对比 | 7 |
| `content/frameworks/` | `framework` | 分析框架 | 1 |
| `content/playbooks/` | `playbook` | 可执行打法 | 2 |
| `content/people/` | `person` | 人物 | 1 |
| `content/threads/` | `thread` | 跨页演进线索 | 4 |
| `content/glossary/` | `glossary` | 术语短页 | 6 |
| `content/cases/` | `case` | 案例拆解 | 0（待扩充） |

## 五大财经域（本站身份）

| domain | 含义 | 域入口 |
|:---|:---|:---|
| `growth` | 经济增长与周期 | `/topics/macro-growth/` |
| `inflation` | 通胀与商品 | `/topics/macro-inflation/` |
| `policy` | 货币与财政政策 | `/topics/macro-policy/` |
| `credit` | 利率与信用 | `/topics/macro-credit/` |
| `allocation` | 估值与资产配置 | `/topics/macro-allocation/` |

另有 `industry` 域（行业与产业链题材，10 篇），以及 4 个 **OS 托管域**入口
`organization` / `strategy` / `talent` / `company`（随本站同步发布，完整站在 https://oswiki.aiforworld.cn）。

## 写作与校验规则

1. 必填 frontmatter：`title` / `slug` / `type` / `domain` / `core_takeaway` / `last_updated`。
2. `type: topic` 只允许上表九个域入口 slug；非域主题请改用 `concept` / `framework` 等。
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
