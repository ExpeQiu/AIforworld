---
title: 特斯拉 FSD
slug: tesla-fsd
core_takeaway: 特斯拉 FSD（Full Self-Driving）以纯视觉 BEV 感知与端到端路线为主，在北美以 Beta/订阅形式迭代，强调数据闭环与 OTA。
last_updated: '2026-07-20'
geo_publish: true
related:
  - adas-overview
  - l2-vs-l3-boundary
  - camera-vision
  - perception-stack
  - lidar-vs-pure-vision
  - tech-adas
vault_source: products/tesla-fsd.md
type: product
domain: adas
schema_type: FAQPage
product_kind: tech
---
# 特斯拉 FSD

## 一句话定位

**FSD**（Full Self-Driving）是特斯拉面向量产车的高级辅助驾驶软件包，以多摄像头纯视觉感知与自研算力平台为底座，通过车队数据与 OTA 持续迭代功能边界；公开命名不等于法规自动驾驶等级。

## 关键技术点

| 技术点 | 说明 |
|:---|:---|
| 感知路线 | 公开坚持纯视觉为主，多摄像头输入，BEV / 占用网络等表述见于官方与技术分享 |
| 算力平台 | HW3、HW4（AI4）等自研域控迭代，具体算力与车型绑定，以厂家公开为准 |
| 数据闭环 | 影子模式、车队回流数据用于训练与验证，是软件迭代核心机制 |
| 规划控制 | 公开路线向神经网络端到端规划演进，传统模块化边界在弱化 |
| OTA / FOTA | 功能与模型可经空中升级推送，区域版本不同步属常态 |
| 商业形态 | 北美常见订阅 / 买断；中国功能列表与命名以特斯拉中国发布为准 |
| 与 Autopilot | Autopilot 为基础 ADAS；FSD 为更高阶软件包，能力集因市场而异 |

## 适用边界 / 不是什么

- **适用**：在驾驶员监督下的高速 / 城市辅助驾驶讨论、纯视觉路线对照、数据闭环与 OTA 案例。
- **不是**：已获普遍法规认证的 L3/L4「无人驾驶」产品；也不是全球统一功能集——北美 FSD Beta 与中国可用能力不可直接等同。
- **边界**：运行设计域（道路类型、天气、施工、交警手势等）以当地软件版本说明为准；驾驶员始终负有接管责任（多数司法辖区仍按 L2 辅助理解）。

## 与相邻 concepts 的映射说明

- [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概述]]：FSD 落在「高级辅助」产品层，需与法规等级分开表述。
- [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]：对应「传感器输入 → 表征 → 下游规划」中的视觉主导实现。
- [[PFwiki/Autocar-wiki/glossary/camera-vision|摄像头视觉]]：硬件与成像链路基础；FSD 是其上的系统产品。
- [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 vs L3]]：用于澄清 marketed 名称与责任边界。
- [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]]：对照华为 ADS 等融合路线的技术取舍。

## FAQ

### FSD 等于 L3 或 L4 吗？

不等于。公开品牌名称不决定 SAE/国标等级；在多数地区仍属驾驶员负责的 L2 级辅助，是否进入更高责任等级以当地认证与用户手册为准。

### 为什么坚持不用激光雷达？

特斯拉公开论述强调视觉信息密度、成本与数据规模优势；工程上仍依赖毫米波等辅助（配置因车型/年款而异）。路线争议见对照文，不宜简化为「绝对优劣」。

### Autopilot 和 FSD 怎么区分？

Autopilot 通常指基础巡航、变道等 ADAS；FSD 为更高阶软件包（城市导航辅助等）。具体功能清单以当地购买页与发布说明为准。

### 中国市场能用到与北美相同的能力吗？

不能默认等同。地图、法规、数据与软件分支差异显著，必须以特斯拉中国官方功能列表与 OTA 说明为准。

### 端到端是否意味着不可解释、不可验证？

端到端降低模块接口，但量产仍需场景覆盖、仿真与路测验证；公开材料未给出完整验证细节时，应标注「以厂家公开为准」。

## 相关链接

- [[PFwiki/Autocar-wiki/topics/tech-adas|ADAS 技术专题]]
- [[PFwiki/Autocar-wiki/threads/from-adas-to-robotaxi|从 ADAS 到 Robotaxi]]
- [[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]]
- [[PFwiki/Autocar-wiki/concepts/fota|FOTA]]
