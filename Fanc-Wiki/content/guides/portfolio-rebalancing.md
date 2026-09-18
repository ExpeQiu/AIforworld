---
title: 组合再平衡
slug: portfolio-rebalancing
core_takeaway: 再平衡把配置从观点拉回风险预算：用规则卖出相对强势、买入相对弱势，管理漂移与相关性变化。
last_updated: '2026-08-10'
geo_publish: true
related:
  - asset-allocation-framework
  - equity-bond-correlation
  - risk-parity
  - all-weather-portfolio
  - risk-premium
  - valuation-framework
type: guide
domain: allocation
schema_type: HowTo
---
没有再平衡，战略配置会慢慢变成“让赢家决定仓位”。再平衡是配置框架的执行层。

## 快速结论

1. 先有目标风险预算，再谈再平衡  
2. 时间触发与阈值触发可组合  
3. 相关升至同向时，再平衡不能创造分散，只能降低漂移

## 方法对比

| 方法 | 做法 | 优点 | 成本 |
|:---|:---|:---|:---|
| 日历再平衡 | 月/季调回 | 简单纪律 | 可能在趋势中过早卖 |
| 阈值再平衡 | 偏离超阈值才调 | 减少交易 | 阈值要校准 |
| 波动再平衡 | 按风险贡献调 | 贴近风险平价 | 估计误差 |
| 现金流再平衡 | 用申赎调 | 少卖资产 | 依赖现金流 |

上游见 [资产配置框架](/guides/asset-allocation-framework/)；相关失效见 [股债相关性](/compare/equity-bond-correlation/)。

## 操作步骤

1. **写下目标权重/风险预算**（股、债、金/商品、现金）  
2. **选择触发规则**（时间、阈值或混合）  
3. **设定交易成本与税负约束**  
4. **定义压力规则**：相关转正或流动性危机时降低杠杆、提高现金  
5. **记录每次偏离原因**：宏观观点 vs 机械再平衡，避免混为一谈

## 与策略的关系

- [风险平价](/assets/risk-parity/)：再平衡是风险贡献漂移的纠正器  
- [全天候](/assets/all-weather-portfolio/)：四象限暴露靠再平衡维持  
- [杠铃](/assets/barbell-strategy/)：防止进攻端偶然变过大

## FAQ

### 牛市再平衡是否总是吃亏？
短期可能少赚；换来的是风险预算不被牛市绑架，以及回撤时有买力。

### 相关转正时还要再平衡买债券吗？
机械买债可能买在通胀冲击中。应先更新区制与风险预算，再执行。见 [滞胀](/concepts/stagflation/)。

### 再平衡频率多少合适？
零售组合季度或阈值 5% 常用；含杠杆/风险平价需要更高频监控波动。
