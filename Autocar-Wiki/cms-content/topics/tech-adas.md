---
title: 智能驾驶
slug: tech-adas
core_takeaway: 感知—规划—控制链路与 ODD 定义，构成可验证的辅助驾驶能力体系；级别数字不如能力边界与接管责任清晰。
last_updated: '2026-07-20'
geo_publish: true
related:
  - adas-overview
  - perception-stack
  - planning-control
  - adas-capability-map
  - l2-vs-l3-boundary
  - lidar-vs-pure-vision
  - tesla-fsd
  - huawei-ads
vault_source: topics/tech-adas.md
type: topic
domain: adas
schema_type: TechArticle
---
# 智能驾驶

**一句话**：智驾不是「级别越高越好」，而是**在声明的 ODD 内**，感知、规划、控制与人机接管是否可验证、可退出。

本域回答三类问题：系统怎么分层？传感器与算法怎么选型？量产车宣称的 L2 / NOA / 城市领航到底边界在哪？

---

## 本域覆盖什么

| 议题 | 典型问题 | 先读 |
|:---|:---|:---|
| 能力分层 | L2 / L2+ / L3 差在责任还是功能？ | [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 与 L3 边界]]、[[PFwiki/Autocar-wiki/guides/adas-capability-map|智驾能力地图]] |
| 感知栈 | 激光雷达还是纯视觉？毫米波还要吗？ | [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]、[[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]] |
| 决策与控制 | 规划、控制、域控各自管什么？ | [[PFwiki/Autocar-wiki/concepts/planning-control|规划与控制]]、[[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]] |
| 运营边界 | ODD 是什么、为何决定能不能开？ | [[PFwiki/Autocar-wiki/concepts/odd-operational-design-domain|ODD]] |
| 演进线索 | 从辅助驾驶到 Robotaxi 差在哪？ | [[PFwiki/Autocar-wiki/threads/from-adas-to-robotaxi|从 ADAS 到 Robotaxi]] |

总览入口：[[PFwiki/Autocar-wiki/concepts/adas-overview|智能驾驶辅助概览]]。

---

## 推荐阅读路径

1. **对齐术语**：先读 [[PFwiki/Autocar-wiki/concepts/adas-overview]]，分清 AEB、ACC、LCC、NOA 等能力名词。
2. **看清边界**：用 [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary]] 区分「营销级别」与「法规责任」。
3. **理解感知路线**：对照 [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision]] 与 [[PFwiki/Autocar-wiki/concepts/perception-stack]]。
4. **落到产品**：再看具名方案 [[PFwiki/Autocar-wiki/products/tesla-fsd|特斯拉 FSD]]、[[PFwiki/Autocar-wiki/products/huawei-ads|华为 ADS]]，对照车型页的智驾标签。

---

## 关键矛盾（选型时先想清楚）

| 矛盾 | 一侧 | 另一侧 |
|:---|:---|:---|
| 成本 vs 冗余 | 少传感器、低 BOM | 多模态冗余、坏天气更稳 |
| 功能广 vs ODD 严 | 城市领航宣传广 | 官方可用路段/天气/车速受限 |
| 算法迭代 vs 验证成本 | OTA 快速加功能 | 回归测试与安全证据链变重 |
| 用户便利 vs 法律责任 | 脱手体验 | 仍需驾驶员监控（多数 L2） |

---

## 域内具名技术产品

| 产品 | 路线标签 | 链接 |
|:---|:---|:---|
| 特斯拉 FSD | 纯视觉为主、端到端演进 | [[PFwiki/Autocar-wiki/products/tesla-fsd|/products/tesla-fsd/]] |
| 华为 ADS | 多传感器融合、高阶 NOA | [[PFwiki/Autocar-wiki/products/huawei-ads|/products/huawei-ads/]] |

车型页的「智驾」行应回链本域概念，避免只堆参数。

---

## 与相邻域的关系

- **座舱**：[[PFwiki/Autocar-wiki/topics/tech-cockpit]] — HMI、接管提示、语音与智驾强耦合，但软件栈常分离。
- **安全**：[[PFwiki/Autocar-wiki/topics/tech-safety]] — 功能安全、SOTIF 思维与 EEA 决定智驾能否量产落地。
- **电驱/电池**：动力与能量管理影响加速、能量回收，但不替代智驾能力声明。

---

## FAQ

### 「L2+」算不算 L3？

一般不算。国内大量「L2+ / 高阶智驾」仍是 **L2 组合辅助** 的能力增强，驾驶员须持续监控；法规意义上的 L3 有条件自动驾驶与责任划分更严，见 [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 与 L3 边界]]。

### 买车时最该看哪三条公开信息？

① 官方声明的 **ODD**（路段、天气、车速）；② 是否要求手握方向盘 / 监控状态；③ 传感器配置与功能是否匹配（有激光雷达 ≠ 一定更强）。用地图页：[[PFwiki/Autocar-wiki/guides/adas-capability-map|智驾能力地图]]。

### 为什么同样叫「城市 NOA」，体验差很大？

地图覆盖、算力与模型版本、接管策略、以及是否在复杂路口开放差异巨大。对比时应以**同一城市、同一时段可开通功能**为准，而非宣传口号。

### 本域和产品专区怎么一起用？

技术专区回答「是什么 / 怎么选路线」；产品专区车型页回答「这台车公开搭了什么」。先概念后车型，避免被参数表带偏。
