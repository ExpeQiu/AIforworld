---
title: 智驾能力地图
slug: adas-capability-map
core_takeaway: 从预警、ACC/LKA 到高速领航，按能力层级与 ODD 建立智驾功能导航，避免越级理解。
last_updated: '2026-07-28'
geo_publish: true
related:
  - adas-overview
  - perception-stack
  - l2-vs-l3-boundary
  - odd-operational-design-domain
  - lidar-vs-pure-vision
  - planning-control
  - tech-adas
  - from-adas-to-robotaxi
vault_source: guides/adas-capability-map.md
type: guide
domain: adas
schema_type: HowTo
---
# 智驾能力地图

## 这份指南做什么

把智驾相关营销名称还原为可核对的**能力层级 × ODD（运行设计域）**地图，帮助购车对比、内容审稿与站内导航时避免「越级理解」：例如把城市领航直接写成自动驾驶，或把传感器配置写成等级证明。总览入口：[[PFwiki/Autocar-wiki/concepts/adas-overview|智能驾驶辅助概览]]；域入口：[[PFwiki/Autocar-wiki/topics/tech-adas]]。若关心量产辅助与无人车队的分界，另读线索 [[PFwiki/Autocar-wiki/threads/from-adas-to-robotaxi|从 ADAS 到 Robotaxi]]。

本页不替代说明书与法规文本，只提供阅读与对比的坐标系。

## 地图 / 清单

| 层级 | 代表功能 | 驾驶员角色 | 阅读入口 |
|:---|:---|:---|:---|
| 预警 | FCW、LDW、盲区提醒 | 全程驾驶 | [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概览]] |
| 纵向/横向辅助 | ACC、LKA、组合跟车居中 | 监控 + 随时接管 | 同上 |
| 组合辅助（L2 框架常见） | 高速/城市领航类（NOA 等） | 仍负监控责任（国内常见表述） | [[PFwiki/Autocar-wiki/concepts/odd-operational-design-domain|ODD]] |
| 有条件自动驾驶 | L3（限定 ODD） | 法规定义下可转移部分责任 | [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 vs L3]] |
| 传感器路线 | 纯视觉 / 多传感器融合 | — | [[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]] |
| 软件栈 | 感知 → 规划控制 | — | [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]、[[PFwiki/Autocar-wiki/concepts/planning-control|规划控制]] |

使用地图时先横向对齐「功能名称」，再纵向核对「在什么路、什么天气、什么车速可用，退出条件是什么」。

## 推荐阅读顺序

1. [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概览]]：对齐术语与责任底线  
2. [[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]：传感器与算法在系统中的位置  
3. [[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 vs L3 边界]]：名称不能代替等级与责任  
4. [[PFwiki/Autocar-wiki/concepts/odd-operational-design-domain|ODD]]：功能边界清单化  
5. 需要路线选型时再读传感器对比与规划控制  
6. 跨域总览：[[PFwiki/Autocar-wiki/guides/nev-tech-map|新能源汽车技术地图]]  

## 选型 / 使用建议

| 你的问题 | 建议动作 |
|:---|:---|
| 两家都叫「城市领航」 | 对齐 ODD、公开范围、接管与退出策略，而非 slogan |
| 关心夜间/雨天 | 查降级策略与传感器配置，而非只看演示 |
| 关心芯片算力 | 算力是约束之一；数据闭环与软件版本同样重要 |
| 日常使用 | 按系统要求保持监控，注意退出提示，勿在 ODD 外强开 |
| 写稿表述 | 区分「辅助」「有条件自动驾驶」「车队 L4」三套话术 |

## 如何避免被名称带偏

同一厂商不同年款、同一功能不同市场的命名也可能变化。建议建立三列对照：官方功能名、对应能力层级（预警 / 辅助 / 组合辅助 / 有条件自动驾驶）、以及说明书中的运行设计域摘要。若公开材料缺少退出条件、天气限制或接管要求，应视为信息不完整，而不是默认「全场景可用」。评测记录建议固定路线与时段，分别统计接管次数、系统退出原因与误报/漏报感受，并注明软件版本。跨品牌比较时，优先对齐「能在什么路做什么」，再讨论传感器多寡与算力数字。

## FAQ

### 如何对比两家车企的智驾？

先对齐功能清单与 ODD，再看传感器、算力、公开测试与事故响应机制；避免只比营销名称或短视频。

### NOA 和 L2 什么关系？

领航类功能在国内量产语境中多落在 L2 组合辅助框架，驾驶员仍负监控责任；以说明书与法规表述为准。

### 城市领航比高速难在哪？

交通参与者更密、规则与博弈更多，感知与规划长尾更重，ODD 退出通常更频繁。

### 有激光雷达就更安全吗？

不一定。安全取决于系统设计、冗余、验证与正确使用；传感器只是输入之一。

### 从哪里开始读站内文档？

本页 → 概览 → 感知 → L2/L3 → ODD；传感器争议再进对比页。
