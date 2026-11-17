---
title: 充电技术地图
slug: charging-tech-map
core_takeaway: 从家用慢充、交流桩到直流快充与换电，按场景选补能路径，并理解车端 BMS 与平台电压约束。
last_updated: '2026-07-20'
geo_publish: true
related:
  - dc-fast-charging
  - 800v-architecture
  - electric-drive
  - battery-system
  - 400v-vs-800v
  - onboard-charger
  - thermal-management
  - v2g
  - tech-edrive
  - bms
vault_source: guides/charging-tech-map.md
type: guide
domain: edrive
schema_type: HowTo
---
# 充电技术地图

## 这份指南做什么

按**使用场景**整理补能路径：家充、公共交流、直流快充、换电与双向放电，并标出车端真实约束——[[PFwiki/Autocar-wiki/concepts/onboard-charger|OBC]] 上限、电池允许电流、电压平台、[[PFwiki/Autocar-wiki/concepts/bms|BMS]] 曲线与 [[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]。避免只比较充电桩铭牌峰值千瓦数。域入口：[[PFwiki/Autocar-wiki/topics/tech-edrive]]。

实际充电功率通常是车、电池、线缆、协议与温度的**最小值**；地图用于选路径，不替代具体车型充电说明。

## 地图 / 清单

| 场景 | 方式 | 功率量级（常见公开范围） | 关键约束 | 入口 |
|:---|:---|:---|:---|:---|
| 夜间家充 | AC 慢充 | 约 3–7 kW | 配电容量、OBC | [[PFwiki/Autocar-wiki/concepts/onboard-charger|车载充电机]] |
| 目的地停车 | 公共 AC | 约 7–22 kW | 车端 OBC 上限 | 同上 |
| 旅途补能 | DC 快充 | 约 60–360+ kW | 电池、热、桩、协议 | [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]] |
| 高压平台 | 800V 等 | — | 兼容与升压策略 | [[PFwiki/Autocar-wiki/glossary/800v-architecture|800V]]、[[PFwiki/Autocar-wiki/compare/400v-vs-800v|400V vs 800V]] |
| 特定车型 | 换电 | 分钟级 | 车型与站网绑定 | — |
| 对外供电 | V2L/V2H/V2G | 通常远低于快充 | 硬件与协议 | [[PFwiki/Autocar-wiki/glossary/v2g|V2G]] |

## 推荐阅读顺序

1. [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]]：理解功率曲线与「后半段变慢」  
2. [[PFwiki/Autocar-wiki/glossary/800v-architecture|800V 架构]] 与 [[PFwiki/Autocar-wiki/compare/400v-vs-800v|400V vs 800V]]  
3. [[PFwiki/Autocar-wiki/concepts/bms|BMS]] 与 [[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]：冬季与高温为何更慢  
4. 有双向需求再读 [[PFwiki/Autocar-wiki/glossary/v2g|V2G]]  
5. 电池系统背景：[[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]]  

## 选型 / 使用建议

| 你的情况 | 建议 |
|:---|:---|
| 通勤有固定车位 | 优先合规家充；按日里程与配电选功率，不必盲目追高 |
| 高频高速长途 | 同时看峰值、30–80% 区间表现、站网覆盖 |
| 纠结 800V | 无超充刚需时，成熟 400V 仍合理 |
| 日常操作 | 认证线缆与桩；避免私改；关注限功率提示 |
| 写稿 | 区分「桩峰值」「车端峰值」「实际曲线平均值」 |

## 读充电曲线而不是读口号

完整补能体验取决于：从低电量到目标电量的时间、过程中是否频繁降功率、到达目的地后是否还要排队、以及家充是否足够覆盖日常里程。公共桩峰值功率只是上限广告；车端电池温度、荷电状态与协议握手会改写实际曲线。选车时可要求或查找第三方实测的百分之十到百分之八十补能时间，并记录环境温度。对增程与插混车型，还应区分纯电补能与燃油补能的使用比例，避免把「能快充」理解成「必须依赖超充网络」。双向放电若作为卖点，应单独核对外放电功率、持续时间与质保条款，勿与直流快充混为一谈。

## 家充与公共补能如何搭配

对多数家用场景，合规家充解决日常里程，公共直流快充解决偶发长途。若居住条件无法装桩，应优先评估目的地充电与通勤路径上的交流桩可用性，而不是只购买更高峰值快充车型。车队或网约场景则相反：利用率高，快充与热管理持续能力权重上升。无论哪种，都应核对车辆对充电标准与枪线的支持说明，并避免使用来源不明的转接装置。把补能策略写成「家充托底、快充救急、换电看网络」，比单一追求千瓦数字更接近真实使用。

## FAQ

### 为什么快充后半段变慢？

高 SOC 区间 BMS 降电流保护电芯，属常见策略。

### 家充必须装 11 kW 吗？

不必须。取决于配电、OBC 上限与日均补电量；许多通勤场景 7 kW 足够。

### 换电和快充冲突吗？

是不同补能与商业路线；按车型支持与网络覆盖选择。

### 冬季充电为什么更慢？

低温下可能先加热再大功率充电，允许电流更低。

### 桩显示很高功率车却充不满？

实际取各环节最小值；铭牌峰值很少全程可达。

### V2L 能当快充反过来用吗？

不能等同。对外放电功率与场景通常远低于直流快充。
