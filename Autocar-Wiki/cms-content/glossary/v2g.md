---
title: V2G
slug: v2g
core_takeaway: V2G 让车辆电池向电网反向送电，需车端、桩端与电网协议协同，目前多处于试点与特定场景。
last_updated: '2026-07-20'
geo_publish: true
related:
  - battery-system
  - bms
  - charging-tech-map
  - onboard-charger
  - dc-fast-charging
  - tech-edrive
vault_source: glossary/v2g.md
type: glossary
domain: edrive
schema_type: FAQPage
---
# V2G（Vehicle-to-Grid）

## 术语定义

**V2G** 指电动汽车与电网之间的**双向能量交互**：车辆不仅从电网取电，也可在协议、计量与调度允许时向电网送电。动力电池因此被看作可调度的分布式储能单元。相近但不等同的概念包括：

| 缩写 | 含义 | 与 V2G 关系 |
|:---|:---|:---|
| V2G | 车 ↔ 公共/配电网 | 本词条主体 |
| V2H | 车 → 家庭负荷 | 家庭侧供电，未必并网结算 |
| V2L | 车 → 外部用电设备 | 插座级对外放电 |
| V2X | 双向/对外供电统称 | 厂商口径宽窄不一 |

补能全景仍以单向充电为主，见 [[PFwiki/Autocar-wiki/guides/charging-tech-map|充电技术地图]]。

## 为什么重要

若车端、桩端与电网侧打通，电动车可在电价低谷充电、高峰放电，或为家庭/微网提供备份电力。价值取决于效率损耗、电池循环成本、电价机制与合同，而不是「电池很大就能当电站」。对工程来说，双向变换、隔离、计量与 [[PFwiki/Autocar-wiki/concepts/bms|BMS]] 寿命窗口是硬前置；对用户来说，先分清车型支持的是 V2L、V2H 还是真正并网 V2G。

## 关键分层 / 对照

| 条件层 | 要点 |
|:---|:---|
| 车端硬件 | 支持双向的 [[PFwiki/Autocar-wiki/concepts/onboard-charger|OBC]] 或专用模块；高压隔离与保护 |
| 桩端/接口 | 双向桩或支持放电的接口与协议 |
| 调度与计量 | 与电网/聚合商对齐，涉及结算与并网准入 |
| BMS 策略 | SOC 窗口、功率限制、循环计数，保护寿命 |
| 法规与市场 | 试点与正式并网规则因地区而异，不宜外推 |

与 [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]] 不冲突：快充解决旅途补能，V2G 解决可选调节；功率量级通常不在同一档。

## 边界与误区

1. **V2L ≠ V2G**：能给电器供电，不等于已接入电网调度与结算。
2. **「卖电必赚」不可默认**：需计入变换损耗、电池磨损与电价规则。
3. **频繁深循环可能加速衰减**：是否划算取决于 SOH 策略与质保条款。
4. **对外放电功率通常远低于快充峰值**：勿用桩的千瓦数想象放电能力。

## FAQ

### 买车应看说明书哪一项？

确认是否支持双向充电/对外放电，支持的是 V2L、V2H 还是并网 V2G，以及配套桩与功率上限。

### 会不会把电池用坏？

合理设计会限制放电深度与功率；额外循环仍计入寿命预算，不宜当作无成本储能。

### 和慢充、快充冲突吗？

不冲突，是能力叠加。多数日常仍以单向充电为主。

### 现在普及了吗？

公开信息显示多地仍以试点、特定车型与配套桩为主；是否可用以当地电网与车型说明为准。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]] · [[PFwiki/Autocar-wiki/concepts/bms|BMS]] · [[PFwiki/Autocar-wiki/guides/charging-tech-map|充电技术地图]] · [[PFwiki/Autocar-wiki/topics/tech-edrive|电驱域]]
