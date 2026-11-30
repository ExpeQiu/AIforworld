---
title: 电驱系统
slug: tech-edrive
core_takeaway: 电机、电控与高压平台协同，决定动力响应、效率与充电体验；400V/800V 与 BEV/PHEV/EREV 是两条正交选型轴。
last_updated: '2026-07-20'
geo_publish: true
related:
  - electric-drive
  - electric-control-inverter
  - 800v-architecture
  - 400v-vs-800v
  - phev-vs-bev-vs-erev
  - charging-tech-map
  - onboard-charger
  - range-extender
  - byd-eight-in-one-drive
  - huawei-driveone
vault_source: topics/tech-edrive.md
type: topic
domain: edrive
schema_type: TechArticle
---
# 电驱系统

**一句话**：电驱域管的是「怎么把电能变成车轮动力」，以及「高压平台与补能链路是否匹配目标体验」——不是单一电机功率标称。

本域覆盖电驱总成、电控/逆变器、车载充电机、400V/800V、动力形式（纯电/插混/增程）与充电技术地图。

---

## 本域覆盖什么

| 议题 | 典型问题 | 先读 |
|:---|:---|:---|
| 电驱总成 | 多合一集成带来什么？ | [[PFwiki/Autocar-wiki/concepts/electric-drive|电驱系统]]、[[PFwiki/Autocar-wiki/concepts/electric-control-inverter|电控/逆变器]] |
| 高压平台 | 800V 一定更快吗？ | [[PFwiki/Autocar-wiki/glossary/800v-architecture|800V 架构]]、[[PFwiki/Autocar-wiki/compare/400v-vs-800v|400V vs 800V]] |
| 动力形式 | 插混 / 纯电 / 增程怎么选？ | [[PFwiki/Autocar-wiki/compare/phev-vs-bev-vs-erev|PHEV vs BEV vs EREV]]、[[PFwiki/Autocar-wiki/concepts/range-extender|增程式]] |
| 补能链路 | 交流慢充、直流快充、V2G？ | [[PFwiki/Autocar-wiki/guides/charging-tech-map|充电技术地图]]、[[PFwiki/Autocar-wiki/concepts/onboard-charger|车载充电机]]、[[PFwiki/Autocar-wiki/glossary/v2g|V2G]] |
| 器件 | 为什么提 SiC？ | [[PFwiki/Autocar-wiki/glossary/sic-power-device|SiC 功率器件]] |

---

## 推荐阅读路径

1. **总成与效率**：读 [[PFwiki/Autocar-wiki/concepts/electric-drive]] + [[PFwiki/Autocar-wiki/concepts/electric-control-inverter]]。
2. **电压平台选型**：用 [[PFwiki/Autocar-wiki/compare/400v-vs-800v]] 对齐预期，再读术语 [[PFwiki/Autocar-wiki/glossary/800v-architecture]]。
3. **动力形式选型**：家庭场景用 [[PFwiki/Autocar-wiki/compare/phev-vs-bev-vs-erev]]；增程细节见 [[PFwiki/Autocar-wiki/concepts/range-extender]]。
4. **补能地图**：[[PFwiki/Autocar-wiki/guides/charging-tech-map]] → 具体概念 [[PFwiki/Autocar-wiki/concepts/dc-fast-charging]]（电池域）与 [[PFwiki/Autocar-wiki/concepts/onboard-charger]]。
5. **具名产品**：[[PFwiki/Autocar-wiki/products/byd-eight-in-one-drive|八合一电驱]]、[[PFwiki/Autocar-wiki/products/huawei-driveone|华为 DriveONE]]。

---

## 关键矛盾

| 矛盾 | 一侧 | 另一侧 |
|:---|:---|:---|
| 峰值功率 vs 持续能力 | 短时加速漂亮 | 热限制下掉功率 |
| 高压平台 vs BOM | 800V + SiC 利于快充/减线束 | 器件与绝缘设计成本 |
| 集成度 vs 维修 | 多合一减重增效 | 单点失效影响面大 |
| 无里程焦虑 vs 复杂度 | PHEV/EREV | 双系统重量、NVH、保养项 |

---

## 两条正交选型轴

```text
电压平台轴：  400V  ←————————→  800V
动力形式轴：  BEV   /  PHEV  /  EREV
```

可独立组合（例如 800V 纯电、400V 插混）。选车时先定**日常补能条件**与**长途比例**，再谈平台电压。

---

## 域内具名技术产品

| 产品 | 要点 | 链接 |
|:---|:---|:---|
| 比亚迪八合一电驱 | 高度集成电驱总成 | [[PFwiki/Autocar-wiki/products/byd-eight-in-one-drive|/products/byd-eight-in-one-drive/]] |
| 华为 DriveONE | 电驱 + 充电协同方案 | [[PFwiki/Autocar-wiki/products/huawei-driveone|/products/huawei-driveone/]] |

---

## 与相邻域

- **电池**：[[PFwiki/Autocar-wiki/topics/tech-battery]] — 倍率、热管理决定电驱能吃多少功率。
- **安全**：[[PFwiki/Autocar-wiki/topics/tech-safety]] — 高压互锁、绝缘监测与碰撞断电。
- **智驾**：扭矩请求与能量回收策略需与底盘/智驾协调，但能力声明仍归 adas 域。

---

## FAQ

### 电机功率越大越好吗？

不一定。峰值功率、持续功率、传动效率与热管理一起决定体感；同功率下 **SiC + 好热管理** 往往比单纯抬标称更有感。

### 家用必须上 800V 吗？

不必须。无高频高压快充需求时，成熟 400V 生态仍够用；见 [[PFwiki/Autocar-wiki/compare/400v-vs-800v|400V vs 800V]]。

### 增程和插混如何一句话区分？

增程日常多以电驱驱动、发动机主要发电；插混常可发动机直接参与驱动。细节见 [[PFwiki/Autocar-wiki/compare/phev-vs-bev-vs-erev]]。

### V2G 和 V2L 是一回事吗？

不是。V2L 偏车端对外放电用电；V2G 强调与电网互动，标准与商业模式更复杂，见 [[PFwiki/Autocar-wiki/glossary/v2g|V2G]]。
