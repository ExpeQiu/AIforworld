# [newtype Wiki](https://wiki.newtype.pro/) 全面研究

## 一、站点定位

**newtype Wiki** 是黄益贺（Huang Yihe）个人内容体系的**结构化知识导航层**，由 [newtype.pro](https://www.newtype.pro/) 的长期输出「编译」而成。

| 维度 | 说明 |
|------|------|
| 作者 | 黄益贺 / Huang Yihe |
| 主站 | [www.newtype.pro](https://www.newtype.pro/)（Substack，持续发布 + 订阅） |
| Wiki | [wiki.newtype.pro](https://wiki.newtype.pro/)（结构化收录 + 长尾搜索 + AI 引用） |
| 语言 | 中文（zh-CN） |
| 部署 | Vercel（HSTS、CDN 缓存） |
| 最近更新 | 2026-06-27 |

**核心分工逻辑**（来自 GEO 概念页）：

- **Substack = 河流**：有语境、有节奏、表达观点、建立关系
- **Wiki = 地图**：定义概念、串联关系、降低新读者理解门槛

这不是文章归档站，而是把 270+ Note、80 期 Newsletter、200+ 视频脚本提炼成**可导航、可搜索、可被 AI 引用的知识资产**。

---

## 二、内容规模与信息架构

根据 [api/pages.json](https://wiki.newtype.pro/api/pages.json) 和首页统计：

| 类型 | 数量 | 路径示例 |
|------|------|----------|
| 概念页 Concepts | 30 | `/concepts/ai-os/` |
| 实体页 Entities | 18 | `/entities/claude/` |
| 线索页 Threads | 11 | `/threads/ai-engineering-trilogy/` |
| 指南 Guides | 10+ | `/guides/build-personal-ai-os/` |
| 对比 Compare | 7 | `/compare/claude-code-vs-opencode/` |
| 主题 Topics | 4 | `/topics/ai-os/` |
| 工具 Tools | 3 | `/tools/obsidian-mcp/` |
| 术语 Glossary | 10+ | `/glossary/skills/` |
| 产品 Products | 1 | `/products/newtype-os/` |
| **总页面** | **111** | 含分区索引页 |

**六层页面模型**（创作者 Wiki 方法论）：

```mermaid
graph TD
    A[Concepts 原创概念] --> B[Topics 主题入口]
    B --> C[Guides 实践指南]
    C --> D[Glossary 术语]
    D --> E[Compare 对比决策]
    E --> F[Threads 跨文章线索]
    F --> G[Entities 人物/公司/工具]
```

每页通常包含：**一句话定义 → 核心论点 → 来源追溯 → 相关概念互链 → Substack 原文链接**。

---

## 三、技术架构与 GEO 设计

这是该 Wiki 最值得研究的部分——它本身就是 **GEO（Generative Engine Optimization）** 的实战样板。

### 3.1 AI 友好基础设施

| 文件 | 作用 |
|------|------|
| [llms.txt](https://wiki.newtype.pro/llms.txt) | 站点摘要，告诉 AI「这是什么、核心页面在哪」 |
| [llms-full.txt](https://wiki.newtype.pro/llms-full.txt) | 完整 LLM 上下文 |
| [api/profile.json](https://wiki.newtype.pro/api/profile.json) | 机器可读站点画像（作者、产品、核心概念） |
| [api/pages.json](https://wiki.newtype.pro/api/pages.json) | 111 页索引 + 文本预览 + 关联标签 |
| sitemap.xml | 标准 SEO 站点地图 |
| robots.txt | **精细爬虫策略** |

**robots.txt 策略**（值得借鉴）：

- **允许**：OAI-SearchBot、ChatGPT-User、Claude-SearchBot、PerplexityBot、Googlebot、Bingbot（检索/引用）
- **禁止**：GPTBot、ClaudeBot、Google-Extended、CCBot（训练爬虫）
- 显式声明 `LLMS: https://wiki.newtype.pro/llms.txt`

### 3.2 页面级 GEO 设计

- **对比页 + 工作流页** 是 AI 搜索最「吃」的内容类型（作者已验证有效）
- 标题直接覆盖真实搜索词，如「OpenCode 和 Claude Code 有什么区别：价格、模型、插件、工作流对比」
- 每页含 **TL;DR / 快速答案表 / FAQ**，结构化程度高
- JSON-LD 结构化数据 + 页面级 AI 指令（GEOHead 组件）

### 3.3 LLM Wiki 方法（Karpathy 路线）

传统 RAG 痛点：每次提问重新读文档，Token 大、一致性差。

**卡帕西方法**：AI 把素材「编译」成结构化 Wiki（实体页、概念页、主题总结页），提问时查 Wiki 而非原始文档。AI 从「一次性检索生成器」升级为「持续知识编译器」。

在 AI OS 中的位置：

```
INPUT → PROCESSING → OUTPUT/Wiki
```

---

## 四、核心思想体系

### 4.1 中心范式：AI OS

> 以 Claude Code / OpenCode + Obsidian + Skills 搭建的个人 AI 操作系统。

**解决的核心问题**：人生数据散落在几十个 App 孤岛，AI 只能给通用建议。

**解法**：一切信息统一存储为 Markdown 文件，AI 通过读写文件来辅助你。

**技术栈分层**：

| 层级 | 组件 | 作用 |
|------|------|------|
| 存储层 | Markdown / Obsidian | 长期记忆 |
| 执行层 | Claude Code / OpenCode | 读写文件、运行命令 |
| 方法层 | Skills / SOP | 固化工作标准 |
| 编排层 | 多 Agent / newtype OS | 复杂任务分工 |
| 外部信息层 | Kimi Claw / OpenClaw | 实时信息回灌 |

### 4.2 AI 工程三部曲（Threads 线索）

| 阶段 | 年份 | 核心 | 关键词 |
|------|------|------|--------|
| Prompt Engineering | 2023 | 怎么措辞 | 黑箱试探，脆弱 |
| Context Engineering | 2025 | 给 AI 看什么 | Context Rot |
| **Harness Engineering** | 2026 | 给 AI 造一个世界 | 环境设计 > 模型能力 |

**Harness 三支柱**：
1. 给 Agent **地图**（AGENTS.md 渐进式披露），不是手册
2. 用 **确定性约束**（linter/测试）替代规范性说明
3. **Agent 自我维护循环**（持续扫描、自动 PR）

同一模型在不同 Harness 下，解题率可从 2% 到 12%——**六倍差距来自环境设计**。

### 4.3 30 个原创概念（四大集群）

**超级个体 · 人生哲学**
- [超级个体](https://wiki.newtype.pro/concepts/super-individual/)：不是全能战士，是超级导演；核心从 "I can DO" → "I can DEFINE"
- [人生杠杆](https://wiki.newtype.pro/concepts/life-leverage/)：代码 + 内容 + AI，无需许可的新三杠杆
- [个人主权](https://wiki.newtype.pro/concepts/personal-sovereignty/)：五维度主权 + 落地四步法
- [记忆资产](https://wiki.newtype.pro/concepts/memory-assets/)：AI 协作积累的偏好/知识应跟人走

**认知 · 思维**
- [叙事框架](https://wiki.newtype.pro/concepts/narrative-framework/)：Narrative 是压缩算法
- [认知坍塌](https://wiki.newtype.pro/concepts/cognitive-collapse/)：从高熵采样退化为偏见采样
- [问题定义能力](https://wiki.newtype.pro/concepts/problem-definition/)：定义问题比解决问题更稀缺

**AI 技术 · 工程**
- [万物皆文件](https://wiki.newtype.pro/concepts/everything-is-a-file/)：Unix 哲学在 AI 时代复活
- [多 Agent 编排](https://wiki.newtype.pro/concepts/multi-agent-orchestration/)：Chief-Deputy-Specialist 三层
- [GEO](https://wiki.newtype.pro/concepts/geo/)：SEO 在生成式 AI 时代的进化
- [隐性知识显性化](https://wiki.newtype.pro/concepts/tacit-knowledge-explicitization/)：AI 通过示范学习把默会知识转成工作流

**经济 · 权力**
- [AI 算力图谱](https://wiki.newtype.pro/concepts/ai-compute-map/)：硬件三层 + 五层蛋糕
- [HBM 超级周期](https://wiki.newtype.pro/concepts/hbm-supercycle/)：存储结构性跃迁
- [中间层价值清算](https://wiki.newtype.pro/concepts/middle-layer-value-reset/)：SaaS 中介垄断终结

### 4.4 9 条主题线索（Threads）

最有价值的「阅读路径」：

1. [超级个体进化路径](https://wiki.newtype.pro/threads/super-individual-evolution-path/) — #013→#031→#037→#056→#065→#066→#067
2. [AI 工程三部曲](https://wiki.newtype.pro/threads/ai-engineering-trilogy/) — Prompt→Context→Harness
3. [文件哲学与 AI OS](https://wiki.newtype.pro/threads/file-philosophy-and-ai-os/) — 实践→哲学→方法论
4. [经济权力底层逻辑](https://wiki.newtype.pro/threads/economic-power-fundamentals/) — 泡沫→HBM→光互联

---

## 五、产品生态

| 产品 | 定位 |
|------|------|
| **newtype OS** | 面向内容创作的多 Agent 编排系统（OpenCode 上层产品化） |
| **@newtype-os/cli** | 命令行入口，启动命令 `nt` |
| **@newtype-os/plugin** | Agent、Skills、工作流插件层 |

**工具选择哲学**（对比页总结）：

| 工具 | 定位 | 适合 |
|------|------|------|
| Claude Code | 成熟一体化 Agent | 快速入门、稳定体验 |
| OpenCode | 开放可改装 Agent 底座 | 搭建个人 AI OS |
| Cursor | AI 原生代码编辑器 | 日常写代码界面 |
| Codex | 项目级 Agent 交付 | 代码/文档/PPT 持续执行 |
| newtype OS | 内容创作系统化 | 研究→写作→编辑→归档流水线 |

---

## 六、搭建方法论（可复用）

来自 [如何搭建个人 AI OS](https://wiki.newtype.pro/guides/build-personal-ai-os/) 和 [创作者为什么需要 Wiki](https://wiki.newtype.pro/guides/how-to-build-wiki-for-creator/)：

### 个人 AI OS 七步路径

1. **文件系统**：`INPUT / PROCESSING / OUTPUT / ARCHIVE`
2. **Obsidian**：Local-first 知识库
3. **Skills/命令**：固化重复工作流
4. **工具调用**：Obsidian CLI、MCP、终端
5. **Agent 分工**：Chief / Deputy / researcher / writer / editor
6. **验收标准**：Harness Engineering 思路
7. **外部信息层**：Kimi Claw → Markdown → Obsidian

### 创作者 Wiki 最小可行

**20 个核心页面起步**：
- 5 概念 + 5 高频问题 + 5 高搜索术语 + 3 对比页 + 2 指南

**Newsletter ↔ Wiki 协作**：
- Newsletter 发新观点 → Wiki 沉淀概念 → Wiki 链回原文 → 新文引用 Wiki 减少重复

---

## 七、与你工作的关联

你本地 `GEO/` 目录已有相关研究（GEO 诊断表、与 SEO 区别、行业实施方案等）。newtype Wiki 是一个**可对照的完整 GEO 落地案例**：

| 你的 GEO 研究 | newtype Wiki 实践 |
|---------------|-------------------|
| GEO 与 SEO 区别 | Wiki 做定义/对比/教程长尾；Substack 做观点/热点 |
| llms.txt 概念 | 根目录 llms.txt + llms-full.txt + profile.json |
| 结构化内容 | 对比页 7 篇 + 指南 10+ 篇，标题即搜索词 |
| 爬虫策略 | robots.txt 区分检索 vs 训练爬虫 |
| 内容瀑布 | Newsletter → Wiki → GEO 引用 → 品牌资产 |

---

## 八、总结判断

**newtype Wiki 的本质**：不是 CMS 或文档站，而是**个人思想系统的产品化**——把持续输出编译成 AI 时代可引用的知识基础设施。

**三个层次价值**：
1. **对人类**：概念导航 + 阅读路径，降低进入门槛
2. **对搜索引擎**：稳定结构 + 长尾覆盖 + 互链图谱
3. **对 AI 系统**：llms.txt + 结构化页面 + 精细 robots 策略，提高引用概率

**最值得学习的做法**：
- 文章（河流）与 Wiki（地图）分工
- 对比页/工作流页作为 GEO 核心内容类型
- 机器可读 API（profile.json、pages.json）
- 概念页含「来源追溯 + 演变 + 互链」三件套
- 用 Codex/Agent 从现有内容批量「编译」Wiki，而非手写

---

如需进一步深入某个方向（例如：复刻其 GEO 技术栈、按同样结构搭建你的 Wiki、或抽取概念页模板），可以直接说具体目标。