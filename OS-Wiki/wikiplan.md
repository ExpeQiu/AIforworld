# wiki.aiforworld.com 个人内容系统网站规划

基于你的 [个人内容系统方案](file:///Users/expeqiu/Library/Mobile%20Documents/iCloud~md~obsidian/Documents/expe/Document/guide/个人内容系统方案.md) 与 [newtype Wiki](https://wiki.newtype.pro/) 的设计范式，以下是面向 **wiki.aiforworld.com** 的落地规划。

---

## 一、站点定位

### 1.1 一句话定义

**AI For World Wiki** = 把 `Document/` 知识库编译成「概念能讲清 → 产品能选型 → 企业能落地」的**个人 AI 知识地图**，服务人类导航、搜索引擎长尾、AI 引用三层目标。

### 1.2 与主站分工

| 渠道 | 域名 | 角色 | 内容 |
|:---|:---|:---|:---|
| **河流层** | `aiforworld.cn` / 公众号 | 有观点、有节奏、有转化 | 大话AI、AI企业数字化 |
| **地图层** | `wiki.aiforworld.com` | 定义稳定、结构清晰、GEO 优化 | 概念 / 对比 / 指南 / 产品 |
| **证据层** | Obsidian 内部 | 不公开 | 来源摘要、项目复盘 |

对标 newtype 的 Substack ↔ Wiki 分工，你的河流是**公众号系列**，Wiki 是**解释系统**，不是文章归档。

### 1.3 差异化（相对 newtype）

| 维度 | newtype Wiki | wiki.aiforworld.com |
|:---|:---|:---|
| 中心范式 | AI OS / 超级个体 | 三域认知链（基础→产品→企业） |
| 强项垂直 | 创作者工具链 | 企业 AI 落地 + 汽车/制造 |
| 河流渠道 | Substack Newsletter | 公众号（大话AI / AI企业数字化） |
| 概念来源 | 30 个原创概念 | 8 个已有 + SDD/Harness/GEO 等企业范式 |
| 首批规模 | 111 页 | MVP 20 页 → 50 页 |

---

## 二、信息架构

### 2.1 URL 结构

```
wiki.aiforworld.com/
├── /                                    # Wiki Index（三域全景导航）
│
├── topics/                              # 三域入口（对标 newtype topics/）
│   ├── ai-fundamentals/                 # 基础概念
│   ├── ai-products/                     # 产品洞察
│   └── ai-enterprise/                   # 企业应用
│
├── concepts/                            # 概念页 — 三域均有，GEO 核心
│   ├── harness-engineering/
│   ├── ai-agent-components/
│   ├── sdd-methodology/
│   └── geo-strategy/
│
├── products/                            # 产品实体 — products 域
│   ├── claude-code/
│   ├── cursor/
│   └── openclaw/
│
├── compare/                             # 对比页 — GEO 第一优先级
│   ├── claude-code-vs-cursor/
│   ├── buy-copilot-or-build-agent/
│   └── rag-vs-fine-tuning/
│
├── guides/                              # 指南页 — enterprise 域核心
│   ├── enterprise-ai-implementation/
│   ├── enterprise-ai-knowledge-base/
│   └── automotive-ai-landscape/
│
├── threads/                             # 跨域演进线索
│   ├── ai-engineering-trilogy/          # Prompt→Context→Harness
│   └── enterprise-ai-maturity/
│
├── glossary/                            # 术语 — fundamentals 域
│   ├── mcp/
│   ├── rag/
│   └── agentic-workflow/
│
├── llms.txt
├── llms-full.txt
├── api/profile.json
├── api/pages.json
├── robots.txt
└── sitemap.xml
```

**与 newtype 的差异处理**：
- 不设 `entities/` 人物页（内部保留，不公开）
- 不设 `tools/` 独立分区（产品页 + 指南页覆盖）
- 用 **三域 topics/** 替代 newtype 的 AI OS / Claude Code 等主题入口

### 2.2 首页设计（对标 newtype Wiki Index）

首页 = **三域导航 + 页面类型索引 + 统计**，结构如下：

```mermaid
graph TB
    subgraph Hero["首屏"]
        H1["AI For World Wiki"]
        H2["概念能讲清 → 产品能选型 → 企业能落地"]
        H3["基于 Document 知识库 · 67 来源摘要 · 2 河流系列"]
    end

    subgraph Domains["三域入口卡片"]
        D1["AI 基础概念<br/>fundamentals"]
        D2["AI 产品洞察<br/>products"]
        D3["AI 企业中应用<br/>enterprise"]
    end

    subgraph Types["页面类型索引"]
        T1["Concepts 概念"]
        T2["Products 产品"]
        T3["Compare 对比"]
        T4["Guides 指南"]
        T5["Threads 线索"]
        T6["Glossary 术语"]
    end

    Hero --> Domains
    Domains --> Types
```

**首页各区块内容**：

| 区块 | 内容 | 参考 newtype |
|:---|:---|:---|
| 首屏 | 定位语 + 最近更新日期 | Wiki Index 标题区 |
| 三域卡片 | 各域 3-5 条核心页链接 | Concepts 四大集群表 |
| Concepts 表 | 概念 \| 一句话 \| 域 \| 来源系列 | 超级个体/AI工程表 |
| Compare 表 | 对比页 \| 目标 Query | Compare 分区 |
| Guides 表 | 指南页 \| 适用场景 | Guides 分区 |
| Threads 表 | 线索 \| 串联内容 | Threads 分区 |
| 统计 | 页数 / 覆盖素材 / 最近更新 | 底部统计 |

### 2.3 导航栏

```
[Logo] AI For World Wiki    Concepts | Products | Topics | Guides | Compare | Glossary | Threads    [搜索]
```

Topics 下拉 = 三域入口；Compare / Guides 独立露出（GEO 高 ROI 类型）。

---

## 三、三域内容地图

### 3.1 域 1：AI 基础概念 (`/topics/ai-fundamentals/`)

**回答**：这个词/范式是什么？

| 子主题 | 已有页 | MVP 待建 |
|:---|:---|:---|
| 工程范式 | Harness工程 ✅ | Context Engineering、AI工程三部曲 thread |
| Agent 体系 | AI_Agent组件化 ✅ | Agent Memory、MCP glossary |
| 认知框架 | 意图委托 ✅（第一性思维/产品思维改库内保留） | — |
| 基础设施 | — | RAG vs 微调 compare |

**首页展示示例**（对标 newtype Concepts 表）：

| 概念 | 一句话定义 | 域 | 来源 |
|:---|:---|:---:|:---|
| Harness工程 | 给 AI 装上门禁和轨道 | enterprise | AI企业数字化 |
| AI Agent 组件化 | 长眼睛/长手/长记性 | fundamentals | 两者 |
| 意图委托式交互 | 用户从操作员变监督员 | fundamentals | 大话AI |

### 3.2 域 2：AI 产品洞察 (`/topics/ai-products/`)

**回答**：这个工具值不值得用？怎么选？

| 子主题 | MVP 页 | 目标 Query |
|:---|:---|:---|
| 编码 Agent | Claude Code、Cursor、Codex | Claude Code 是什么 |
| 对比选型 | Claude Code vs Cursor、AI对话三巨头 | Claude Code 和 Cursor 区别 |
| 工作流 | 怎么选编码 Agent guide | 编码 Agent 怎么选 |

素材池：`input/02_AI与工具/`（200+ 篇）+ 67 来源摘要中工具类。

### 3.3 域 3：AI 企业中应用 (`/topics/ai-enterprise/`)

**回答**：企业里 AI 怎么落地？

| 子主题 | 已有/待建 | 差异化 |
|:---|:---|:---|
| 落地范式 | SDD ✅、Harness ✅、GEO战略 ✅ | 企业方法论 IP |
| 场景指南 | 企业AI落地路径、企业智能体全景 | myKW 车企智能体图谱 |
| 行业垂直 | 汽车行业AI应用 | 汽车/制造强项 |
| 买 vs 建 | 买Copilot还是自建Agent compare | 企业决策高频 Query |

---

## 四、页面模板与 GEO 规范

沿用方案中 frontmatter schema，公开层每页必含：

```yaml
---
title: "Claude Code 和 Cursor 有什么区别"
slug: "claude-code-vs-cursor"
type: "compare"
domain: "products"
geo_publish: true
schema_type: "FAQPage"
core_takeaway: "Claude Code 是项目级 Agent，Cursor 是 AI 代码编辑器"
last_updated: "2026-07-01"
---
```

**页面结构**（对标 newtype 对比页）：

1. **快速结论**（首屏 1-2 句，AI 最易抓取）
2. **核心对比表**（≥5 维度）
3. **选择建议**（按角色分支）
4. **常见搜索写法表**（Query 变体覆盖）
5. **FAQ ≥3 条**（JSON-LD FAQPage）
6. **内链 ≥3**（跨域串联三域认知链）
7. **来源追溯**（链到公众号原文，E-E-A-T）

**GEO 基础设施**（照搬 newtype 实践）：

| 文件 | 内容 |
|:---|:---|
| `llms.txt` | 站点摘要 + 三域 + Top 20 页面 URL |
| `api/profile.json` | 作者画像 + 三域定义 + 核心概念 |
| `api/pages.json` | 全页索引 + textPreview + related + domain |
| `robots.txt` | 允许检索爬虫 / 禁止训练爬虫 + `LLMS:` 声明 |

---

## 五、技术架构

### 5.1 双仓库分工

```
Document/wiki/          ← 内部编译层（Obsidian + LLM Agent）
       ↓ sync（geo_publish: true）
web-wiki/               ← 公开 GEO 层（独立 Git 仓库）
       ↓ CI
Vercel → wiki.aiforworld.com
```

### 5.2 技术栈

| 层级 | 选型 | 理由 |
|:---|:---|:---|
| 框架 | **Astro**（首选）或 Next.js SSG | 轻量、Markdown 原生、Schema 注入简单 |
| 内容 | Markdown + YAML frontmatter | 与 Obsidian 兼容 |
| 搜索 | Pagefind | 零成本站内检索 |
| 同步 | `sync-from-document.sh` | filter `geo_publish: true` |
| 部署 | Vercel + CNAME `wiki.aiforworld.com` | 与主站 `aiforworld.cn` 分流 |
| 验证 | `verify.sh` | 断链 + GEO 规范 + llms.txt 生成 |

### 5.3 同步映射

| Obsidian 路径 | 公开 URL |
|:---|:---|
| `wiki/概念/` | `/concepts/` |
| `wiki/产品/` | `/products/` |
| `wiki/对比/` | `/compare/` |
| `wiki/指南/` | `/guides/` |
| `wiki/主题/`（thread 类型） | `/threads/` |
| `wiki/来源摘要/` | **不同步** |
| `wiki/人物/` | **不同步** |

### 5.4 profile.json 示例结构

```json
{
  "name": "AI For World Wiki",
  "author": "…",
  "url": "https://wiki.aiforworld.com",
  "tagline": "概念能讲清 → 产品能选型 → 企业能落地",
  "domains": {
    "fundamentals": { "label": "AI 基础概念", "url": "/topics/ai-fundamentals/" },
    "products": { "label": "AI 产品洞察", "url": "/topics/ai-products/" },
    "enterprise": { "label": "AI 企业中应用", "url": "/topics/ai-enterprise/" }
  },
  "coreConcepts": [
    { "title": "Harness工程", "url": "/concepts/harness-engineering/" },
    { "title": "SDD方法论", "url": "/concepts/sdd-methodology/" },
    { "title": "GEO战略", "url": "/concepts/geo-strategy/" }
  ],
  "rivers": [
    { "name": "大话AI", "platform": "公众号" },
    { "name": "AI企业数字化", "platform": "公众号" }
  ]
}
```

---

## 六、首批 20 页 MVP（公开层）

按 GEO ROI 排序，三域各 6-7 页：

### fundamentals ×7

| # | 类型 | slug | 状态 |
|:---:|:---|:---|:---:|
| 1 | concept | harness-engineering | ✅ 已有 |
| 2 | concept | ai-agent-components | ✅ 已有 |
| 3 | concept | intent-delegation | ✅ 已有 |
| 4 | compare | rag-vs-fine-tuning | 待建 |
| 5 | glossary | mcp | 待建 |
| 6 | thread | ai-engineering-trilogy | 待建 |
| 7 | topic | ai-fundamentals | 入口页 |

### products ×7

| # | 类型 | slug | 状态 |
|:---:|:---|:---|:---:|
| 8 | product | claude-code | 待建 |
| 9 | product | cursor | 待建 |
| 10 | compare | claude-code-vs-cursor | 待建 |
| 11 | compare | ai-chat-trio | 待建 |
| 12 | guide | choose-coding-agent | 待建 |
| 13 | product | openclaw | 待建 |
| 14 | topic | ai-products | 入口页 |

### enterprise ×6

| # | 类型 | slug | 状态 |
|:---:|:---|:---|:---:|
| 15 | concept | sdd-methodology | ✅ 已有 |
| 16 | concept | geo-strategy | ✅ 已有 |
| 17 | guide | enterprise-ai-implementation | 待建 |
| 18 | compare | buy-copilot-or-build-agent | 待建 |
| 19 | guide | automotive-ai-landscape | 待建 |
| 20 | topic | ai-enterprise | 入口页 |

**MVP 统计**：6 页可直接发布，14 页待编译。

---

## 七、视觉与品牌

### 7.1 风格方向

参考 newtype Wiki 的**极简知识库风格**，适配 aiforworld 品牌：

| 元素 | 建议 |
|:---|:---|
| 色调 | 深色/浅色双模式，主色沿用 aiforworld 品牌色 |
| 排版 | 中文为主，表格密集，首屏快速结论突出 |
| 域标签 | 每页顶部 badge：`基础概念` / `产品洞察` / `企业应用` |
| 内链样式 | 概念链蓝色、对比链橙色、指南链绿色（域色编码） |
| 页脚 | 链回 `aiforworld.cn` + 公众号二维码 |

### 7.2 与主站联动

- 公众号文章底部 CTA：「延伸阅读 → wiki.aiforworld.com/concepts/xxx」
- Wiki 每页「来源追溯」链回公众号原文
- 主站导航增加 Wiki 入口

---

## 八、实施路线

```mermaid
gantt
    title wiki.aiforworld.com 实施
    dateFormat YYYY-MM-DD
    section Phase 0 结构对齐
    目录+schema+lint           :p0, 2026-07-01, 5d
    section Phase 1 内容编译
    补建14页+河流内链          :p1, after p0, 14d
    section Phase 2 公开层MVP
    web-wiki仓库+部署+GEO      :p2, after p1, 21d
    section Phase 3 闭环运营
    50页+AI引用验证            :p3, after p2, 60d
```

| 阶段 | 周期 | 交付物 | DoD |
|:---|:---:|:---|:---|
| **Phase 0** | 3-5 天 | `wiki/产品/` `对比/` `指南/` 目录；frontmatter 统一；lint 脚本 | 8 概念页补 `domain`；index 三域可浏览 |
| **Phase 1** | 1-2 周 | 14 页新内容；2 篇河流内链 Wiki | 内部 Wiki 30+ 页 |
| **Phase 2** | 2-3 周 | web-wiki 仓库；Vercel 部署；llms.txt 等 | **20 页公开可访问**；GSC 提交 |
| **Phase 3** | 持续 | 50+ 页；月度 AI 引用抽检 | 核心 Query 引用率 ≥30% |

---

## 九、KPI

| 指标 | Phase 2 | Phase 3（6 个月） |
|:---|:---:|:---:|
| 公开页数 | 20 | 50+ |
| 三域均衡 | 各 ≥6 | 各 ≥15 |
| 河流内链率 | 80% | 100% |
| GEO 规范通过率 | 100% | 100% |
| 核心 Query AI 引用 | 基线测量 | ≥30% |
| 有机流量月环比 | — | +20% |

---

## 十、关键决策点

需要你确认或选择的 3 项：

1. **技术栈**：Astro（更轻） vs Next.js（与现有项目统一）—— 若无强约束，建议 Astro
2. **域名**：`wiki.aiforworld.com` vs `wiki.aiforworld.cn` — 建议 `.com` 与 GEO 国际化一致
3. **首批优先级**：若时间紧，先上 **6 已有概念页 + 4 对比页 + 2 指南页 = 12 页** 最小 GEO 闭环

---

整体方案是在 newtype 的「河流 + 地图 + GEO 基础设施」框架上，用**三域认知链**和**企业落地**差异化定位。内部 Obsidian Wiki 已完成约 60%，瓶颈在对比页/指南页补建和 `web-wiki/` 公开层。

需要的话，我可以下一步直接：**初始化 web-wiki 仓库结构**，或 **按首批清单开始编译某几页**。