---
title: "期权未平仓合约分布（OI Distribution）"
slug: "oi-distribution"
type: concept
domain: allocation
geo_publish: true
schema_type: Article
core_takeaway: "Call/Put OI 最大行权价是机构期权卖方（庄家）的防御城墙，可作为反向指标揭示支撑/阻力真实位置。"
last_updated: "2026-09-17"
related: [liquidity-cycle, credit-spread, inventory-cycle, dollar-liquidity, risk-premium, barbell-strategy, market-maker]
---

# 期权未平仓合约分布（OI Distribution）

> 期权链上的"庄家防御工事地图"——通过未平仓合约（Open Interest）的分布，反推机构期权卖方（Market Maker / 大资金）愿意捍卫的价格边界。

## 一句话定义

**OI Distribution** 是期权链上各行权价的未平仓合约集中度，反映**期权卖方（writer）愿意承担多少风险来守卫某个价位**。它本质是机构在衍生品市场留下的"持仓成本与防御意图"地图。

---

## 一、为什么重要：价格之外的真实战场

传统 K 线只显示"过去发生了什么"，但 OI 告诉你"**未来谁在防守哪条线**"。

- 创建一个 1 万张合约的 OI，需要几千万至上亿资金 → **零售做不出来**
- 高 OI 一定是**机构期权卖方（option writers）的足迹**
- 他们卖出期权 ≠ 看空市场，而是赌**价格不会突破某条线**
- 因此他们会**主动捍卫**该行权价：用 delta hedge 在现货市场反向操作

> 译：OI 不是价格预测指标，而是**机构防御工事的鸟瞰图**。

---

## 二、核心机制：双侧防御

### 2.1 Call OI（看涨期权未平仓）

- **Call 卖方**（通常机构）= 收权利金，赌价格**不涨破行权价**
- 最大 Call OI 行权价 = **机构认定的"市场顶部"**
- 当价格逼近：卖方会**卖出标的**（delta hedge）压制上涨
- 若价格**突破**：卖方巨亏，被动平仓（short covering rally）→ 价格加速上行

### 2.2 Put OI（看跌期权未平仓）

- **Put 卖方** = 收权利金，赌价格**不跌破行权价**
- 最大 Put OI 行权价 = **机构认定的"市场底部"**
- 当价格逼近：卖方会**买入标的**（delta hedge）托底
- 若价格**跌破**：卖方巨亏，被动平仓（short squeeze）→ 价格加速下行

### 2.3 攻防图谱（文字版）

```
价格
 ↑
 │   ╔═══════╗      ← 阻力位：最大 Call OI 行权价
 │   ║ 卖方 ║        （机构护盘，赌不涨破）
 │   ╚═══════╝
 │
 │      [当前价]
 │
 │   ╔═══════╗      ← 支撑位：最大 Put OI 行权价
 │   ║ 买托 ║        （机构托底，赌不跌破）
 │   ╚═══════╝
 ↓
```

### 2.4 攻防决策树（mermaid）

```mermaid
flowchart TD
    Start([价格接近 OI 防御位]) --> CheckSide{在阻力位上方<br/>还是支撑位下方?}
    
    CheckSide -->|接近阻力位<br/>Call OI 集中| ResistCheck{机构卖方<br/>护盘是否成功?}
    CheckSide -->|接近支撑位<br/>Put OI 集中| SupportCheck{机构卖方<br/>托底是否成功?}
    
    ResistCheck -->|成功: 价格回落| ResistOK[Call OI 维持<br/>卖方收权利金<br/>价格区间震荡]
    ResistCheck -->|失败: 价格突破| ResistBreak[Call 卖方巨亏<br/>→ 强制 short cover<br/>→ 加速上涨 📈]
    ResistBreak --> ResistTrade[操作: 突破确认后<br/>顺势做多 / 买 Call]
    
    SupportCheck -->|成功: 价格反弹| SupportOK[Put OI 维持<br/>卖方收权利金<br/>价格区间震荡]
    SupportCheck -->|失败: 价格跌破| SupportBreak[Put 卖方巨亏<br/>→ 强制 long unwind<br/>→ 加速下跌 📉]
    SupportBreak --> SupportTrade[操作: 跌破确认后<br/>顺势做空 / 买 Put]
    
    style ResistBreak fill:#7f1d1d,stroke:#ef4444,color:#fecaca
    style SupportBreak fill:#064e3b,stroke:#10b981,color:#bbf7d0
    style ResistTrade fill:#7f1d1d,stroke:#ef4444,color:#fecaca
    style SupportTrade fill:#064e3b,stroke:#10b981,color:#bbf7d0
    style ResistOK fill:#1e293b,stroke:#475569,color:#94a3b8
    style SupportOK fill:#1e293b,stroke:#475569,color:#94a3b8
```

### 2.5 全景可视化

参见附件 `../assets/oi-distribution.svg`（含 OI 柱状分布、攻防位标注、当前价、突破方向示意）。

---

## 三、实战读取步骤

### 3.1 每日开盘 9:30 必做

1. 打开期权链（券商 / Sensibull / 同花顺等）
2. **忽略溢价（premium）**，直接看 **OI 列**
3. 找两侧最大 OI 集中的行权价

### 3.2 信号解读矩阵

| 信号 | 含义 | 操作 |
|------|------|------|
| Call OI 在某行权价**堆积且仍在增加** | 阻力位明确，机构持续捍卫 | 涨到此位减仓 / 卖 Call |
| Call OI **突然下移**到更低行权价 | 机构对后市信心减弱 | 看跌信号 |
| Put OI **突然上移**到更高行权价 | 机构上调底部预期 | 看涨信号 |
| OI 集中在**临近到期**且**极虚值** | 庄家收"彩票税"动作，无方向意义 | 过滤掉 |
| OI **变化率**（Δ OI）大于绝对值 | 当日新进场的防御意图，更准 | 优先看 Δ OI 而非总量 |

### 3.3 突破时的反向交易

- 价格**突破 Call OI 阻力位** → 卖方被套 → 强制 short covering → 价格加速上涨
- 这是**期权买方的"圣杯"**：让庄家爆仓的 momentum trade
- 同样适用于 Put 支撑位跌破

---

## 四、与东方财富筹码分布的交叉验证

两个独立数据源可以互相佐证：

| 维度 | OI Distribution | 筹码分布（东方财富） |
|------|------------------|----------------------|
| 数据源 | 衍生品市场（期权） | 现货市场（股票） |
| 反映主体 | 机构期权卖方（MM / 大资金） | 所有持仓者（含散户） |
| 时间维度 | 当日 + 滚动（OI 隔夜继承） | 历史累计 |
| 支撑/阻力识别 | 行权价粒度（精确） | 价格区间粒度（粗） |
| 优势 | 反映**机构意图** | 反映**真实持仓成本** |

**理想情况**：OI 支撑位 = 筹码集中区 → 双重确认
**背离信号**：OI 显示有支撑但筹码显示大量套牢 → 警惕，可能是诱多

### 4.1 交叉验证决策矩阵

```mermaid
flowchart LR
    subgraph OI[OI Distribution<br/>衍生品市场]
        OI1[Call OI 集中<br/>= 阻力位]
        OI2[Put OI 集中<br/>= 支撑位]
    end
    
    subgraph Chip[筹码分布<br/>现货市场]
        C1[高位密集峰<br/>= 套牢区]
        C2[低位密集峰<br/>= 持仓成本]
    end
    
    OI1 -.双重确认.-> Conf1[✅ 强阻力<br/>做空胜率↑]
    OI2 -.双重确认.-> Conf2[✅ 强支撑<br/>做多胜率↑]
    
    OI1 -.背离.-> Div1[⚠️ 警惕诱多<br/>OI 说有阻力 但筹码无]
    OI2 -.背离.-> Div2[⚠️ 警惕诱空<br/>OI 说有支撑 但筹码无]
    
    style Conf1 fill:#064e3b,stroke:#10b981,color:#bbf7d0
    style Conf2 fill:#064e3b,stroke:#10b981,color:#bbf7d0
    style Div1 fill:#7f1d1d,stroke:#ef4444,color:#fecaca
    style Div2 fill:#7f1d1d,stroke:#ef4444,color:#fecaca
```

---

## 五、适用边界与陷阱

### 5.1 不适用场景

- **流动性差的小票期权**：OI 集中在少数庄家，虚高
- **末日轮（到期日 < 7 天）**：OI 快速归零，噪声大
- **黑天鹅事件**：机构来不及 delta hedge，OI 失效

### 5.2 常见误区

| 误区 | 真相 |
|------|------|
| "OI 越大 = 阻力越强" | **错**——看 Δ OI（新进场）才反映当下意图，存量可能是已对冲的旧仓 |
| "突破 OI 阻力后立刻做多" | 警惕——可能是诱多突破，看成交量配合 |
| "只看绝对 OI 数字" | 错——必须**比较相对集中度**（如最大 OI 占总量 30%+ 才有意义） |
| "OI 分布适合短线" | **错**——更适合中线波段（OI 是隔夜累积结构，不是日内） |

---

## 六、量化对照（与 MACD/布林带等传统指标的差异）

| 维度 | OI Distribution | MACD / 布林带 |
|------|------------------|---------------|
| 数据源 | 衍生品持仓结构 | 价格序列统计 |
| 反映主体 | 机构行为（供给侧） | 价格动能（需求侧） |
| 滞后性 | **低**（当日 OI 即时更新） | 中（依赖收盘价计算） |
| 反转预测 | **强**（突破触发强制平仓） | 弱（动量钝化） |
| 学习成本 | 中（需理解期权） | 低 |

> **配合使用**：OI 找"机构防线位置" + MACD 找"动能方向" + 布林带找"波动率异常"。

---

## 七、一句话总结

> **OI Distribution 是衍生品市场的"X 光片"**：它穿透价格图表，直接暴露机构期权卖方（庄家）的真实持仓成本与防御意图。读懂它，你就能知道大资金愿意为哪个价位"接刀子"——这是与传统技术分析完全不同的视角。

---

## 附录 B：可视化资源

| 文件 | 类型 | 说明 |
|------|------|------|
| `../assets/oi-distribution.svg` | 静态 SVG | OI 柱状分布 + 攻防位 + 当前价 + 突破方向（10.4KB） |
| 文中 mermaid 决策树 | 流程图 | 攻防机制 + 交叉验证决策矩阵（Obsidian/GitHub 原生渲染） |

---

## 附录：参考来源

1. Whalesbook - *Decoding Support And Resistance Using Option Open Interest* (2024)
2. ORB Trader - *Decoding Open Interest (OI): How to Spot Institutional Support and Resistance in Nifty Options* (2024)
3. HornX Trading - *Order Blocks — The Key to Smart Money Trading in Crypto*（对比概念：现货 Order Block）

## 相关概念

- **liquidity-cycle**：OI 分布的"庄家防御"本质是流动性分层
- **credit-spread**：Put-Call OI 差 = 隐含信用利差信号
- **inventory-cycle**：庄家 delta hedge = 库存周期在衍生品的延伸
- **market-maker**：OI 集中度的供给方主体
- **risk-premium**：Call/Put OI 不对称 = 风险溢价结构