---
title: SOC / SOH
slug: soc-soh
core_takeaway: SOC 表示当前可用电量比例，SOH 表示健康度/容量衰减，均由 BMS 估计并影响续航与质保。
last_updated: '2026-07-28'
geo_publish: true
related:
  - bms
  - battery-system
  - dc-fast-charging
  - thermal-management
  - tech-battery
  - battery-safety-basics
vault_source: glossary/soc-soh.md
type: glossary
domain: battery
schema_type: FAQPage
---
# SOC / SOH

## 术语定义

- **SOC（State of Charge）**：当前可用电量相对「当前可用容量」的百分比估计，是表显续航、低电量限功率与充电结束条件的基础输入。
- **SOH（State of Health）**：相对新电池基准的健康度指标，通常综合可用容量保持率、内阻/功率能力等衰减信息，用于质保判定、二手评估与后台策略收紧。

二者均由 [[PFwiki/Autocar-wiki/concepts/bms|BMS]] 基于电压、电流、温度、库仑累计与历史工况**估计**，不是仪表上的物理「油量传感器」。同一 SOC 数字在不同温度与功率限制下，对应的可放电能量可以不同。

## 为什么重要

对用户，SOC 决定「还能开多远、要不要找桩」；对系统，它参与快充电流曲线、热管理优先级与跛行策略。SOH 多数车型不常驻大屏，却影响长期可用能量、峰值功率与质保争议。理解二者，才能正确阅读续航波动与 [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]] 后半段降速，而不是归因于「电表坏了」。

| 场景 | SOC 作用 | SOH 作用 |
|:---|:---|:---|
| 日常用车 | 表显续航、低电量提示 | 少直接显示 |
| 快充 | 高 SOC 区降电流 | 衰减后允许功率可能收紧 |
| 冬季 | 可用窗口可能收窄 | 内阻升高放大掉电感 |
| 质保 / 二手 | 较少单独作为依据 | 容量保持率是常见焦点 |

背景见 [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]]、[[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]。

## 关键分层 / 对照

| 概念 | 回答的问题 | 常见误解 |
|:---|:---|:---|
| 表显 SOC | 可用电量大概还剩多少 | 等于安时库仑的绝对真值 |
| 可用容量 | 当前温度与限功率下能放出多少 | 永远等于铭牌额定容量 |
| SOH | 相对新车差多少 | 各厂算法与标称口径统一 |
| 内阻上升 | 功率与发热是否变差 | 只看容量百分比即可 |

## 边界与误区

1. **表显续航 ≠ SOC 线性换算**：能耗、车速、空调与驾驶风格都会改写「百分比→公里」。
2. **SOH 不可跨品牌直接对比**：估计方法、基准容量、是否含缓冲区因厂商而异。
3. **低温或充电后的跳变**：多为估计器收敛与可用窗口变化，不一定等于电芯瞬间损坏。
4. **表显「充满」常含缓冲**：保护策略优先于化学极限。

## FAQ

### SOC 100% 是不是电芯真的充满？

多数设计在标称满电附近保留缓冲，表显 100% 对应可用窗口上限。

### SOH 下降到多少算不合格？

以购车合同与质保条款为准；行业常用若干年后剩余容量比例作门槛，但口径不统一。

### 为什么冬天 SOC 掉得快？

低温能耗上升，BMS 也可能收紧可用功率/容量窗口，表显与体感都会变差。

### 用户能自己校准 SOC 吗？

日常无需。偶发跳变多随完整充放或软件标定更新缓解；勿私改高压相关参数。日常风险控制见 [[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]]。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/bms|BMS]] · [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]] · [[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]] · [[PFwiki/Autocar-wiki/topics/tech-battery|电池域]]
