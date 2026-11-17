---
title: 华为 ADS
slug: huawei-ads
core_takeaway: 华为 ADS（Advanced Driving System）采用多传感器融合与 GOD 网络等方案，在鸿蒙智行等车型上提供城市 NOA 与高阶辅助驾驶。
last_updated: '2026-07-20'
geo_publish: true
related:
  - adas-overview
  - perception-stack
  - lidar-vs-pure-vision
  - odd-operational-design-domain
  - domain-controller
  - tech-adas
vault_source: products/huawei-ads.md
type: product
domain: adas
schema_type: FAQPage
product_kind: tech
---
# 华为 ADS

## 一句话定位

**华为 ADS**（Advanced Driving System）是面向量产乘用车的高阶智驾系统产品族，公开路线以激光雷达 + 视觉 + 毫米波等多传感器融合为主，配合 MDC 域控，在限定 ODD 内提供高速 / 城市导航辅助等能力。

## 关键技术点

| 技术点 | 说明 |
|:---|:---|
| 传感器配置 | 公开材料常见激光雷达（线数/型号因代际而异）+ 多目视觉 + 毫米波；具体以车型配置表为准 |
| 感知算法 | 公开提及 GOD（通用障碍物检测）、BEV 融合等表述，版本间能力不同 |
| 算力平台 | MDC 610 / 810 等域控系列，算力与冗余策略因 ADS 代际与车型而异 |
| 地图策略 | 「重图 / 轻图 / 无图」路线并行演进，城市 NOA 对地图依赖以当时版本说明为准 |
| ODD 管理 | 强调运行设计域：道路等级、天气、施工等约束需用户按手册理解 |
| 安全冗余 | 部分版本公开强调感知 / 制动 / 供电冗余，细节以厂家白皮书或发布会为准 |
| 落地载体 | 主要经鸿蒙智行及合作品牌量产车交付，非单一消费电子独立产品 |

## 适用边界 / 不是什么

- **适用**：融合感知高阶辅助、城市 / 高速 NOA、域控与传感器冗余的对照讨论。
- **不是**：已全面免除驾驶员责任的 L3/L4 无人驾驶；也不是与特斯拉 FSD 功能一一对应的同一产品。
- **边界**：ADS 2.x / 3.x 等代际差异大；「无图」不等于任意道路可用。能力以合作车企用户手册与软件版本为准。

## 与相邻 concepts 的映射说明

- [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概述]]：ADS 属供应商级系统方案，落在辅助驾驶产品层。
- [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]：对应多传感器时空融合与障碍物表征。
- [[PFwiki/Autocar-wiki/concepts/odd-operational-design-domain|运行设计域 ODD]]：解释「能开哪里、不能开哪里」的工程边界。
- [[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]]：MDC 是算力与软件部署载体。
- [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]]：对照特斯拉等纯视觉路线的取舍。

## FAQ

### ADS 2.0 与 3.0 主要差在哪里？

公开差异通常体现在感知算法（如 GOD 演进）、对高精地图依赖、算力平台与传感器规格。精确对照表应以华为及合作车企正式发布为准，避免仅凭营销口号推断。

### 带激光雷达就等于更安全或更高等级吗？

不一定。激光雷达改善部分场景感知冗余，但系统安全取决于融合策略、规划控制、制动冗余与 ODD 管理；法规等级另计。

### ADS 是否等于 L3？

多数量产交付仍按驾驶员监督的高阶 L2 辅助理解；若存在有条件自动驾驶认证，须以当地法规与车型认证文件为准，不可由品牌名推断。

### 哪些品牌在用？

主要见于鸿蒙智行及华为智选 / 合作车型；名单随商务合作变化，以各品牌配置表为准。

### 与座舱、电驱如何协同？

智驾、座舱、电驱可同属华为汽车部件生态，但分域开发；HMI 联动（如智驾状态显示）属于集成层，不等于单一控制器。

## 相关链接

- [[PFwiki/Autocar-wiki/topics/tech-adas|ADAS 技术专题]]
- [[PFwiki/Autocar-wiki/products/huawei-driveone|华为 DriveONE]]
- [[PFwiki/Autocar-wiki/products/huawei-harmonyos-cockpit|华为鸿蒙座舱]]
- [[PFwiki/Autocar-wiki/guides/adas-capability-map|ADAS 能力地图]]
