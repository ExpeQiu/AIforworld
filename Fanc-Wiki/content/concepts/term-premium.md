---
title: 期限溢价
slug: term-premium
core_takeaway: 期限溢价是长端利率中超出预期短期利率路径的补偿，QE、供给与宏观不确定性会显著改变它。
last_updated: '2026-08-10'
geo_publish: true
related:
  - yield-curve
  - quantitative-easing
  - government-bonds
  - us-10y-treasury
  - fiscal-expansion
  - real-interest-rate
  - inflation-expectation
type: concept
domain: credit
schema_type: Article
---
长端上行不一定等于市场在交易加息。可能是预期路径上移，也可能只是期限溢价回升。

## 一句话定义

期限溢价是投资者持有较长久期债券相对滚动短债所要求的额外回报（可正可负）。

## 为什么重要

- 拆解 10Y：预期利率 vs 溢价  
- 解释 QE/QT、财政供给对长端的独立冲击  
- 决定“降息但长端不降”是否成立

## 传导机制

```text
10Y ≈ 预期短端路径 + 期限溢价
```

| 冲击 | 期限溢价 | 常见原因 |
|:---|:---|:---|
| QE 买长债 | 常下降 | 久期供给减少 |
| QT / 财政大供给 | 常上升 | 久期供给增加 |
| 宏观不确定性升 | 常上升 | 利率路径更难测 |
| 通胀风险升 | 常上升 | 名义债补偿要求高 |

见 [收益率曲线](/concepts/yield-curve/)、[量化宽松](/concepts/quantitative-easing/)、[财政扩张](/concepts/fiscal-expansion/)。

## 指标观察

- 模型估计的期限溢价（注意模型差异）  
- 央行持仓久期与净供给  
- 实际利率与 BEI 拆分是否解释得了全部变动  

## 失效边界

- 不同溢价模型结论可相反  
- 监管迫使机构买入时可压制溢价（金融抑制）  
- 危机避险买盘可暂时压过供给逻辑

## FAQ

### 如何快速直觉判断？
若短端稳但长端因拍卖/QT 大动，优先怀疑期限溢价而非政策路径。

### 对股票意味着什么？
期限溢价驱动的长端上行同样抬升折现率，但政策含义与“加息交易”不同，风险溢价反应可能更缓和或更混乱。
