---
title: 视觉感知
slug: camera-vision
core_takeaway: 视觉感知以摄像头为主获取车道线、目标物与语义信息，成本低、信息丰富，但对光照与遮挡敏感，常与雷达/激光融合。
last_updated: '2026-07-20'
geo_publish: true
related:
  - perception-stack
  - lidar-vs-pure-vision
  - adas-overview
  - lidar
  - planning-control
  - tech-adas
vault_source: glossary/camera-vision.md
type: glossary
domain: adas
schema_type: FAQPage
---
# 视觉感知（Camera Vision）

## 术语定义

**视觉感知**指利用车载摄像头（前视、周视、环视等）经图像处理与深度学习，提取车道结构、交通参与者、标志标线与可行驶区域等语义与几何信息。它是多数 ADAS / 领航类功能的基础模态：信息密度高、成本相对可控，但距离多为估计或与其他传感器融合结果，对光照、眩光、脏污与遮挡敏感。

需与舱内 DMS/OMS（驾驶员/乘员监测）区分：本词条指**车外环境**视觉。系统位置见 [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]，能力导航见 [[PFwiki/Autocar-wiki/guides/adas-capability-map|智驾能力地图]]。

## 为什么重要

几乎所有量产辅助驾驶都依赖摄像头提供语义；纯视觉与「视觉 + 主动传感器」是长期路线争论的两端，见 [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]]。理解视觉边界，有助于正确阅读 [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS]] 宣传：能识别目标不等于已完成安全驾驶，下游还有 [[PFwiki/Autocar-wiki/concepts/planning-control|规划与控制]] 与 ODD 约束。

## 关键分层 / 对照

| 要素 | 说明 |
|:---|:---|
| 传感器布局 | 前视主相机 + 周视/环视；用途与指标不同 |
| 算法形态 | 检测跟踪、BEV、占用网络、端到端等仍在演进 |
| 算力载体 | 智驾域控 / NPU 实时推理 |
| 典型短板 | 强光、眩光、雨雾、脏污、夜间低照、遮挡 |
| 互补传感器 | 毫米波、[[PFwiki/Autocar-wiki/glossary/lidar|激光雷达]] 等 |

## 边界与误区

1. **「像素越高越聪明」**：算法、标定、数据质量与算力同样关键。
2. **「能看清就能自动驾驶」**：规划、控制、ODD 与责任边界独立存在。
3. **环视泊车相机 ≠ 行车前视主感知**：视场、分辨率与功能安全目标不同。
4. **演示视频光照良好 ≠ 全天候能力**：应关注退出与降级策略。

## FAQ

### 纯视觉方案是不是更「先进」？

先进与否取决于验证闭环与场景覆盖，而非传感器口号。

### 为什么逆光或隧道口容易报警退出？

动态范围与曝光切换挑战大，属于已知视觉弱点；系统应降级或退出。

### 摄像头脏了怎么办？

及时清洁；部分车型有冲洗/加热。失效时按提示接管。

### 和驾驶员监控摄像头是一回事吗？

不是。DMS/OMS 面向舱内；本词条面向车外环境。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]] · [[PFwiki/Autocar-wiki/glossary/lidar|激光雷达]] · [[PFwiki/Autocar-wiki/guides/adas-capability-map|智驾能力地图]] · [[PFwiki/Autocar-wiki/topics/tech-adas|智驾域]]
