---
title: 激光雷达
slug: lidar
core_takeaway: 激光雷达通过主动测距生成 3D 点云，在弱光与几何测距上有优势，常与摄像头融合用于智驾感知。
last_updated: '2026-07-20'
geo_publish: true
related:
  - perception-stack
  - lidar-vs-pure-vision
  - adas-overview
  - planning-control
  - camera-vision
  - tech-adas
vault_source: glossary/lidar.md
type: glossary
domain: adas
schema_type: FAQPage
---
# 激光雷达（LiDAR）

## 术语定义

**激光雷达（LiDAR）** 主动发射激光并测量回波飞行时间（或相位等信息），得到距离与反射强度，形成三维点云，用于目标检测、自由空间估计与定位辅助。它是 [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]] 中的主动测距传感器，常与 [[PFwiki/Autocar-wiki/glossary/camera-vision|视觉感知]]、毫米波雷达融合，再交给 [[PFwiki/Autocar-wiki/concepts/planning-control|规划与控制]]。

量产形态包括机械旋转、半固态（转镜、MEMS 等）与纯固态等路线，差异主要在可靠性、视场、成本与量产成熟度，而非「有没有激光」这一口号本身。

## 为什么重要

摄像头擅长语义（类别、车道线、标志），但对距离与弱纹理场景更敏感；LiDAR 提供较直接的几何测距，有助于夜间、逆光与部分复杂几何场景的稳定性。是否搭载属于工程与成本路线选择，详见 [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]]。对读者而言，关键是：LiDAR 是输入模态之一，不能单独定义自动驾驶等级或责任边界，见 [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概览]]。

## 关键分层 / 对照

| 方面 | 说明 |
|:---|:---|
| 形态 | 机械 / 半固态 / 纯固态等，量产以成本与可靠性权衡 |
| 优势 | 主动测距、弱光相对稳健、几何结构清晰 |
| 挑战 | 成本、脏污与雨雪衰减、时空标定、维修 |
| 系统角色 | 多为融合感知输入，不是「有了就能 L4」 |
| 与毫米波 | 毫米波速度与全天候更友好，空间分辨率通常更粗 |

## 边界与误区

1. **「有激光雷达 = 更高等级自动驾驶」**：等级与责任由系统能力与法规定义，见 [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 vs L3]]。
2. **「点云完美无死角」**：遮挡、极端天气、特殊反射特性物体仍可能失效。
3. **线数/品牌不可直接换算能力**：算法、标定、融合与降级策略同样关键。
4. **脏污未处理当「传感器失灵」**：窗口清洁是使用层基本要求。

## FAQ

### 纯视觉能不能不要激光雷达？

可以构成量产方案；权衡在成本、长尾场景与验证路径，见对比页。

### 雨雪天一定更可靠吗？

不一定。降水与脏污会降低有效点云质量，需与其他传感器及降级策略配合。

### 和毫米波雷达有什么区别？

毫米波对速度与部分恶劣天气更稳健、分辨率通常更粗；LiDAR 空间细节更好、更怕光学污染。

### 用户需要日常维护吗？

保持窗口清洁；严重损伤按手册处理，勿自行拆解精密光学部件。

## 相关链接

- [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]] · [[PFwiki/Autocar-wiki/glossary/camera-vision|视觉感知]] · [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]] · [[PFwiki/Autocar-wiki/topics/tech-adas|智驾域]]
