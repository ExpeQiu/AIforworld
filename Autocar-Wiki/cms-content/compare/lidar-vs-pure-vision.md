---
title: 激光雷达 vs 纯视觉
slug: lidar-vs-pure-vision
core_takeaway: 激光雷达提供直接 3D 测距与几何冗余；纯视觉依赖算法与算力、成本与数据飞轮更优。无绝对赢家，只有匹配 ODD 与冗余策略的方案。
last_updated: '2026-07-20'
geo_publish: true
related:
  - perception-stack
  - lidar
  - camera-vision
  - adas-overview
  - adas-capability-map
  - tech-adas
  - tesla-fsd
  - huawei-ads
vault_source: compare/lidar-vs-pure-vision.md
type: compare
domain: adas
schema_type: FAQPage
---
# 激光雷达 vs 纯视觉

**快速结论**：争论「要不要激光雷达」应改成——**在目标 ODD 里，你的冗余够不够、验证够不够、成本能否支撑**。毫米波等传感器在两条路线里都常保留。

---

## 核心对比

| 维度 | 激光雷达（含多传感器融合） | 纯视觉为主 |
|:---|:---|:---|
| 几何测距 | 主动光探测，深度更直接 | 多依赖双目/多目与学习估计 |
| 夜间 / 逆光 | 相对稳健（仍受天气影响） | 更依赖打光、曝光与模型 |
| 恶劣天气 | 雨雾雪仍有衰减，但几何线索可保留 | 视觉退化更明显 |
| 成本与造型 | 传感器 BOM 与外观约束更高 | 摄像头 + 大算力，外观更干净 |
| 数据与迭代 | 点云标注贵，仿真与真值有优势 | 视觉数据规模大，端到端迭代快 |
| 典型叙事 | 「物理冗余 / 高阶 NOA」 | 「人眼范式 / 规模化」 |

感知全栈：[[PFwiki/Autocar-wiki/concepts/perception-stack]]；术语：[[PFwiki/Autocar-wiki/glossary/lidar]]、[[PFwiki/Autocar-wiki/glossary/camera-vision]]。

---

## 按场景倾向

| 场景 | 倾向 |
|:---|:---|
| 复杂城市、异形障碍、对「看不见的几何」敏感 | 融合路线（含激光雷达）更常见 |
| 成本敏感走量车、强依赖数据闭环 | 纯视觉更易规模化 |
| 恶劣天气频发地区 | 不要只看有无激光雷达，看整车冗余与功能降级策略 |
| 对比两款车 | 对齐 **同一功能 ODD**，再比传感器清单 |

产品对照：[[PFwiki/Autocar-wiki/products/tesla-fsd|特斯拉 FSD]]（视觉为主）、[[PFwiki/Autocar-wiki/products/huawei-ads|华为 ADS]]（融合叙事）。

---

## 边界说明

- 「有激光雷达」≠ 功能一定更强；标定、脏污、融合策略与算力同样关键。
- 「纯视觉」≠ 只有摄像头；常含毫米波、超声波与高精地图/众包地图策略差异。
- 用户可感知差异多在**特定 corner case**，而非直线巡航。

---

## FAQ

### 纯视觉能否达到激光雷达同等安全？

只能在**明确 ODD + 充分验证**下讨论，不能脱离产品谈绝对优劣。

### 为什么有的车去掉激光雷达？

成本、造型、供应链，以及对视觉模型与数据闭环的信心；需对照其官方 ODD 与测试披露。

### 毫米波在两种路线中的角色？

多数量产仍保留，用于速度/距离与部分天气冗余。

### 用户如何感知差异？

夜间施工障碍、异形物体、强光隧道口、雨雾中的稳定可用率与误刹/漏检差异。

### 选车要不要强制「必须有激光雷达」？

不必教条。优先看：功能是否在你的城市开通、接管频率、官方限制说明，再用传感器配置做辅助判断。
