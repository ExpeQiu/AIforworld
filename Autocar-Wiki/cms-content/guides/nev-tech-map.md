---
title: 新能源汽车技术地图
slug: nev-tech-map
core_takeaway: 用五域地图（智驾 / 电池 / 电驱 / 座舱 / 安全）建立新能源汽车技术导航，先定位再深入。
last_updated: '2026-07-20'
geo_publish: true
related:
  - tech-battery
  - tech-edrive
  - tech-adas
  - tech-cockpit
  - tech-safety
  - battery-system
  - adas-capability-map
  - charging-tech-map
  - cockpit-ux-checklist
  - nev-safety-system-map
  - smart-cockpit
vault_source: guides/nev-tech-map.md
type: guide
domain: safety
schema_type: HowTo
---
# 新能源汽车技术地图

## 这份指南做什么

用「五域地图」把新能源汽车技术议题定位到 **电池、电驱、智驾、座舱、安全**，再跳转到概念、术语、对比与指南页。适合建立坐标系，也适合作为站内导航延伸。旧「三电 / 智能 / 整车」已拆为五域：电池与电驱分开，智驾与座舱分开，安全独立，便于检索与产品关联。

使用方式很简单：先问「问题落在哪一域」，再打开对应 topics 入口，而不是从营销词直接跳结论。

## 地图 / 清单

| 域 | 域入口 | 先读概念 / 术语 | 指南 / 对比 |
|:---|:---|:---|:---|
| 电池 | [[PFwiki/Autocar-wiki/topics/tech-battery]] | [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]]、[[PFwiki/Autocar-wiki/concepts/bms|BMS]]、[[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]、[[PFwiki/Autocar-wiki/glossary/soc-soh|SOC/SOH]]、[[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP/CTB]] | [[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]]、[[PFwiki/Autocar-wiki/compare/ctp-vs-ctb|CTP vs CTB]] |
| 电驱 / 补能 | [[PFwiki/Autocar-wiki/topics/tech-edrive]] | [[PFwiki/Autocar-wiki/concepts/electric-drive|电驱]]、[[PFwiki/Autocar-wiki/concepts/electric-control-inverter|电控]]、[[PFwiki/Autocar-wiki/glossary/800v-architecture|800V]]、[[PFwiki/Autocar-wiki/glossary/sic-power-device|SiC]] | [[PFwiki/Autocar-wiki/guides/charging-tech-map|充电技术地图]]、[[PFwiki/Autocar-wiki/compare/400v-vs-800v|400V vs 800V]] |
| 智能驾驶 | [[PFwiki/Autocar-wiki/topics/tech-adas]] | [[PFwiki/Autocar-wiki/concepts/adas-overview|ADAS 概览]]、[[PFwiki/Autocar-wiki/concepts/perception-stack|感知栈]]、[[PFwiki/Autocar-wiki/concepts/odd-operational-design-domain|ODD]] | [[PFwiki/Autocar-wiki/guides/adas-capability-map|智驾能力地图]]、[[PFwiki/Autocar-wiki/compare/l2-vs-l3-boundary|L2 vs L3]]、[[PFwiki/Autocar-wiki/compare/lidar-vs-pure-vision|激光雷达 vs 纯视觉]] |
| 智能座舱 | [[PFwiki/Autocar-wiki/topics/tech-cockpit]] | [[PFwiki/Autocar-wiki/concepts/smart-cockpit|智能座舱]]、[[PFwiki/Autocar-wiki/concepts/fota|FOTA]]、[[PFwiki/Autocar-wiki/concepts/domain-controller|域控制器]] | [[PFwiki/Autocar-wiki/guides/cockpit-ux-checklist|座舱体验检查清单]]、[[PFwiki/Autocar-wiki/compare/smart-cabin-os-choices|座舱 OS 路线]] |
| 安全设计 | [[PFwiki/Autocar-wiki/topics/tech-safety]] | [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]]、[[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|功能安全]]、[[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]]、[[PFwiki/Autocar-wiki/glossary/unece-r155|R155]] | [[PFwiki/Autocar-wiki/guides/nev-safety-system-map|新能源安全体系地图]]、[[PFwiki/Autocar-wiki/compare/distributed-vs-centralized-eea|分布式 vs 集中式 EEA]] |

跨域线索：[[PFwiki/Autocar-wiki/threads/software-defined-vehicle-arc|软件定义汽车演进]]、[[PFwiki/Autocar-wiki/threads/from-adas-to-robotaxi|从 ADAS 到 Robotaxi]]。动力形式：[[PFwiki/Autocar-wiki/compare/phev-vs-bev-vs-erev|PHEV vs BEV vs 增程]]。

**座舱入口说明**：交互卡顿、语音、多屏、手机互联与 OTA 体验，优先走座舱域 → 体验清单 → OS 对比 → FOTA；不要默认归入智驾域。

## 推荐阅读顺序

1. 用上表确认问题属于哪一域（含座舱：交互 / OS / OTA）  
2. 打开对应 **topics** 域页，再读概念页定义与关键矛盾  
3. 用 glossary 对齐术语（800V、SOC/SOH、FOTA、LiDAR 等）  
4. 需要决策时进入 guides / compare  
5. 涉及联网、架构与持续交付时补读 SDV 线索与 R155  

## 选型 / 使用建议

| 目标 | 建议路径 |
|:---|:---|
| 买车补能焦虑 | 电驱域 → 充电地图 → 400V/800V |
| 买车智驾焦虑 | 智驾域 → 能力地图 → L2/L3 与 ODD |
| 车机好不好用 | 座舱域 → 体验清单 → OS 对比 → FOTA |
| 安全与合规 | 安全域 → 安全体系地图 → 电池安全 / 高压 / R155 |
| 写稿防硬伤 | 先五域定位，再引用概念页，避免跨域口号混用 |

## 五域入口如何配合使用

五个域入口页负责「本域覆盖什么、先读什么」；本页负责跨域导航与防走错门。例如补能慢应先走电驱域与充电地图，而不是先争论座舱芯片；车机卡顿应先走座舱体验清单，而不是先升级为智驾能力问题；碰撞与高压问题应走安全体系地图。产品页与品牌页适合作为实例，但技术判断仍应回到概念与对比页的定义。若一篇稿件同时涉及电池结构、八百伏与城市领航，请按域拆段，分别引用对应入口，避免把不同技术轴写成单一「高端配置包」。

## 推荐的最小阅读包

若只有很短时间建立坐标系，可按下列最小包阅读：电池系统与电池安全基础；充电技术地图与四百伏对比八百伏；智驾能力地图与二级三级边界；座舱体验检查清单与固件升级术语；新能源安全体系地图。读完后再按具体问题回表深挖。这样可减少「只看产品配置表」造成的跨域混淆，也方便把后续新增页面挂回五域入口。

## FAQ

### Autocar Wiki 和总站、技术 Wiki 什么关系？

本站聚焦新能源汽车技术地图；[技术 Wiki](https://wiki.aiforworld.cn) 聚焦通用技术与 AI；[总站](https://www.aiforworld.cn) 为入口门户。

### 五域和旧三域有什么区别？

电池与电驱分开，智驾与座舱分开，安全独立成域，便于 GEO 与产品关联。

### 座舱为什么单独成域？

交互、OS 与整车 OTA 已形成独立决策链，不宜再塞进「智驾」或笼统「智能」。

### 800V 是必须的吗？

不是。见 [[PFwiki/Autocar-wiki/glossary/800v-architecture|800V 架构]] 与对比页。

### 如何扩展新页面？

在 `content/` 按类型新增 Markdown，填写 frontmatter（含 `geo_publish: true`），本地 `bash verify.sh` 通过后部署。

### 五域入口链接是否齐全？

是。上表五列均指向已存在的 `tech-battery` / `tech-edrive` / `tech-adas` / `tech-cockpit` / `tech-safety`。
