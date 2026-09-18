# Fanc Wiki 内容规划

> 定位：宏观经济与投资知识库  
> 一句话：**看宏观机制，懂资产定价，建立可复用的投资框架**

本文是内容与信息架构的权威规划；正式搭站、写稿与批量生成前，先读本文与 [content-schema.md](content-schema.md)。

---

## 1. 双区框架

```mermaid
flowchart TB
  index["Wiki Index"]
  research["研究专区"]
  asset["资产专区"]
  index --> research
  index --> asset
  research --> g1["增长 growth"]
  research --> g2["通胀 inflation"]
  research --> g3["政策 policy"]
  research --> g4["信用 credit"]
  research --> g5["配置 allocation"]
  g1 --> concepts["concepts / glossary / compare / guide"]
  g2 --> concepts
  g3 --> concepts
  g4 --> concepts
  g5 --> concepts
  asset --> ac["大类资产"]
  asset --> idx["关键指数"]
  asset --> st["代表策略"]
  ac -->|"related"| concepts
  idx -->|"related"| concepts
  st -->|"related"| concepts
```

| 专区 | 入口 | 内容 |
|:---|:---|:---|
| 研究专区 | 首页 + `/topics/macro-*/` | 五大研究域与概念网络 |
| 资产专区 | 首页 + `/assets/` | 大类资产、关键指数、代表性策略 |

---

## 2. 五大研究域

| domain | topic slug | 中文 |
|:---|:---|:---|
| `growth` | `macro-growth` | 经济增长与周期 |
| `inflation` | `macro-inflation` | 通胀与商品 |
| `policy` | `macro-policy` | 货币与财政政策 |
| `credit` | `macro-credit` | 利率、信用与流动性 |
| `allocation` | `macro-allocation` | 估值与资产配置 |

设计原则：

- `growth` 负责解释基本面变化
- `inflation` 负责解释价格信号与商品传导
- `policy` 负责解释政策反应函数
- `credit` 负责解释金融条件与市场传导
- `allocation` 负责把宏观变量映射到资产定价

---

## 3. 页面类型与放置

| type | 专区 | 说明 |
|:---|:---|:---|
| `topic` | 研究 | 五域入口页 |
| `concept` | 研究 | 核心概念与机制页 |
| `glossary` | 研究 | 术语卡片 |
| `compare` | 研究 | 对比页 |
| `guide` | 研究 | 方法指南 |
| `thread` | 研究 | 跨主题主线 |
| `asset` | 资产 | 大类资产、指数、策略 |

Obsidian 编译层：`Document/fanc-wiki/`。`资产/` 对应 type `asset`，其余与 AI Wiki 相同（概念 / 对比 / 指南 / 主题）。映射见工作区 `architecture/vault-map.json`。

---

## 4. 互链规范

| 从 | 到 | 要求 |
|:---|:---|:---|
| `asset` | `concept` | 至少 3 条 |
| `compare` / `guide` | `concept` | 至少 3 条 |
| `topic` | 域内 `concept` / `asset` | 必须双向导流 |
| `thread` | 多域页面 | 必须跨 2 个以上 domain |
| `concept` | `asset` | 鼓励反向 related |

禁止把研究专区与资产专区做成两套孤岛。用户必须能从“降息”走到“美债/黄金/成长股”，也能从“黄金”走回“实际利率/美元/通胀预期”。

---

## 5. 研究专区：首批 40 页清单

### 5.1 五域入口（#1-5）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 1 | macro-growth | topic | growth | 经济增长与周期 |
| 2 | macro-inflation | topic | inflation | 通胀与商品 |
| 3 | macro-policy | topic | policy | 货币与财政政策 |
| 4 | macro-credit | topic | credit | 利率、信用与流动性 |
| 5 | macro-allocation | topic | allocation | 估值与资产配置 |

### 5.2 P1 种子骨架（#6-20）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 6 | gdp-and-growth-cycle | concept | growth | GDP 与增长周期 |
| 7 | inventory-cycle | concept | growth | 库存周期 |
| 8 | labor-market-cycle | concept | growth | 就业与劳动力市场 |
| 9 | cpi-ppi-deflator | compare | inflation | CPI、PPI 与 GDP 平减指数 |
| 10 | inflation-expectation | concept | inflation | 通胀预期 |
| 11 | commodity-supercycle | thread | inflation | 商品超级周期 |
| 12 | central-bank-toolkit | concept | policy | 央行工具箱 |
| 13 | rate-cut-vs-rate-hike | compare | policy | 降息与加息的资产影响 |
| 14 | fiscal-expansion | concept | policy | 财政扩张 |
| 15 | yield-curve | concept | credit | 收益率曲线 |
| 16 | real-interest-rate | concept | credit | 实际利率 |
| 17 | liquidity-cycle | concept | credit | 流动性周期 |
| 18 | risk-premium | concept | allocation | 风险溢价 |
| 19 | valuation-framework | guide | allocation | 估值框架总览 |
| 20 | asset-allocation-framework | guide | allocation | 资产配置框架 |

### 5.3 P2 机制补全（#21-32）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 21 | output-gap | concept | growth | 产出缺口 |
| 22 | recession-indicators | guide | growth | 衰退指标框架 |
| 23 | stagflation | concept | inflation | 滞胀 |
| 24 | wage-price-spiral | concept | inflation | 工资-价格螺旋 |
| 25 | quantitative-easing | concept | policy | 量化宽松 |
| 26 | balance-sheet-recession | concept | policy | 资产负债表衰退 |
| 27 | term-premium | concept | credit | 期限溢价 |
| 28 | credit-spread | concept | credit | 信用利差 |
| 29 | dollar-liquidity | concept | credit | 美元流动性 |
| 30 | equity-bond-correlation | compare | allocation | 股债相关性 |
| 31 | risk-on-vs-risk-off | compare | allocation | Risk-on 与 Risk-off |
| 32 | portfolio-rebalancing | guide | allocation | 组合再平衡 |

### 5.4 P3 术语与主线（#33-40）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 33 | nowcasting | glossary | growth | Nowcasting |
| 34 | breakeven-inflation | glossary | inflation | 盈亏平衡通胀率 |
| 35 | taylor-rule | glossary | policy | 泰勒规则 |
| 36 | yield-curve-control | glossary | policy | 收益率曲线控制 |
| 37 | financial-conditions-index | glossary | credit | 金融条件指数 |
| 38 | duration | glossary | credit | 久期 |
| 39 | all-weather-framework | thread | allocation | 全天候配置框架 |
| 40 | macro-regime-playbook | thread | allocation | 宏观情景到资产映射 |

---

## 6. 资产专区：首批 18 页清单

### 6.1 大类资产（#41-47）

| # | slug | asset_kind | domain | 中文 |
|:---|:---|:---|:---|:---|
| 41 | equities | asset_class | allocation | 股票 |
| 42 | government-bonds | asset_class | credit | 国债 |
| 43 | gold | asset_class | allocation | 黄金 |
| 44 | commodities | asset_class | inflation | 商品 |
| 45 | usd | asset_class | credit | 美元 |
| 46 | cny | asset_class | policy | 人民币 |
| 47 | reits | asset_class | growth | REITs |

### 6.2 关键指数（#48-55）

| # | slug | asset_kind | domain | 中文 |
|:---|:---|:---|:---|:---|
| 48 | sp500 | index | allocation | 标普 500 |
| 49 | nasdaq-100 | index | allocation | 纳斯达克 100 |
| 50 | csi-300 | index | allocation | 沪深 300 |
| 51 | csi-dividend | index | allocation | 中证红利 |
| 52 | us-10y-treasury | index | credit | 美国 10 年期国债 |
| 53 | china-10y-bond | index | credit | 中国 10 年期国债 |
| 54 | dollar-index | index | credit | 美元指数 |
| 55 | brent | index | inflation | 布伦特原油 |

### 6.3 代表策略（#56-58）

| # | slug | asset_kind | domain | 中文 |
|:---|:---|:---|:---|:---|
| 56 | barbell-strategy | strategy | allocation | 杠铃策略 |
| 57 | risk-parity | strategy | allocation | 风险平价 |
| 58 | all-weather-portfolio | strategy | allocation | 全天候组合 |

---

## 7. 首页与导航建议

首页建议延续参考项目的结构，但替换业务语义：

- 研究专区卡片：显示五个研究域与每域页数
- 资产专区列表：按大类资产、关键指数、策略三组展示
- Threads：展示“商品周期”“全天候”“宏观情景映射”等主线
- Concepts / Guides / Compare：保留结构化入口
- 统计区：显示总页数、各域页数、资产页数量

侧边栏建议顺序：

1. Topics
2. Concepts
3. Assets
4. Guides
5. Compare
6. Glossary
7. Threads

---

## 8. 写作模板摘要

### concept / glossary

一句话定义 -> 为什么重要 -> 传导机制 -> 指标观察 -> 失效边界 -> related

### compare / guide

快速结论 -> 对比表或操作框架 -> 哪些场景适用 -> FAQ -> related

### asset

一句话定位 -> 核心定价因子 -> 常见情景表现 -> 关键观察指标 -> 风险点 -> FAQ -> related

---

## 9. 交付节奏

| 期次 | 范围 | 验收 |
|:---|:---|:---|
| P0 | 文档规划 + schema | 信息架构定稿 |
| P1 | Astro 骨架 + topic + 15 篇种子页 | 首页、路由、内容集合跑通 |
| P2 | 扩到 40 篇研究页 | 研究专区成网 |
| P3 | 补 18 篇资产页 | 资产专区成网 |
| P4 | Pagefind + GEO + 部署 | 搜索与结构化输出可用 |

首个可用版本建议目标：**20-30 页**，先验证结构，再追求规模。

---

## 10. GEO Query 示例

- “降息为什么利好债券” -> `rate-cut-vs-rate-hike` + `government-bonds`
- “黄金和实际利率是什么关系” -> `gold` + `real-interest-rate`
- “收益率曲线倒挂意味着什么” -> `yield-curve`
- “滞胀下什么资产通常占优” -> `stagflation` + `commodities` + `gold`
- “股债相关性为什么会变” -> `equity-bond-correlation`
- “如何理解全天候策略” -> `all-weather-portfolio` + `all-weather-framework`

---

## 11. 后续编码清单

1. 初始化 Astro 工程并迁入参考项目骨架
2. 将 `product` 模型重构为 `asset`
3. 调整 `content.config.ts`、`wiki.ts`、首页与侧边栏文案
4. 先写 5 个 topic 与 10-15 个核心概念页
5. 接入 Pagefind、GEO 与 `verify.sh`
