---
title: 新能源安全体系地图
slug: nev-safety-system-map
core_takeaway: 将 EEA、功能安全、高压安全、电池安全与车身结构串联为新能源量产安全导航。
last_updated: '2026-07-20'
geo_publish: true
related:
  - eea-electrical-architecture
  - functional-safety-iso26262
  - hv-safety
  - battery-system
  - nev-tech-map
  - battery-safety-basics
  - unece-r155
  - body-structure-nev
  - tech-safety
vault_source: guides/nev-safety-system-map.md
type: guide
domain: safety
schema_type: HowTo
---
# 新能源安全体系地图

## 这份指南做什么

「新能源更安全/不安全」这类判断往往混杂电芯试验视频、碰撞成绩、功能安全口号与网络安全认证。本指南把量产相关安全拆成可导航模块：**架构分区、功能安全、高压电气、电池热与结构、车身碰撞路径、网络安全**，并给出阅读顺序。总览：[[PFwiki/Autocar-wiki/guides/nev-tech-map|新能源汽车技术地图]]；域入口：[[PFwiki/Autocar-wiki/topics/tech-safety]]。

目标不是给出单一「安全评分」，而是避免用一个试验或一个广告语代替全链路。

## 地图 / 清单

| 模块 | 回答什么 | 入口 |
|:---|:---|:---|
| 架构 | 算力与网络如何分区、失效如何隔离 | [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]] |
| 功能安全 | E/E 随机失效如何达到安全目标 | [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|ISO 26262]] |
| 高压安全 | 绝缘、互锁、碰撞断电、救援识别 | [[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]] |
| 电池安全 | 电芯—结构—热—BMS | [[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]]、[[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]] |
| 车身结构 | 碰撞传力、电池仓保护 | [[PFwiki/Autocar-wiki/concepts/body-structure-nev|新能源车身结构]] |
| 网络安全 | CSMS、OTA 攻击面 | [[PFwiki/Autocar-wiki/glossary/unece-r155|UNECE R155]]、[[PFwiki/Autocar-wiki/concepts/fota|FOTA]] |

集成路线（如 CTB）会同时改写结构与高压/热边界，术语见 [[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP/CTB]]。

## 推荐阅读顺序

1. 用技术地图确认问题落在电池、电驱、智驾还是安全域  
2. 架构：[[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]]  
3. 功能安全与高压：ISO 26262 → 高压安全  
4. 电池：安全基础 → BMS / 热管理  
5. 结构：车身与电池仓保护  
6. 联网与出口：R155 与 OTA  

## 选型 / 使用建议

| 角色 | 建议 |
|:---|:---|
| 购车用户 | 合规充电；事故后遵循高压指引；勿改装高压系统 |
| 内容/测评 | 分清电芯滥用试验、整车碰撞、功能安全流程、网络安全认证 |
| 工程阅读 | 集成度提高时同步检查碰撞、密封、维修与救援手册变更 |
| 写稿 | 避免「通过某试验=绝对安全」的单点外推 |

## 模块之间如何互相卡住

架构分区决定故障能否被隔离；功能安全决定电子电气失效时是否进入安全状态；高压安全决定碰撞与维修时人员是否可远离带电风险；电池安全决定热失控是否可被抑制或延缓；网络安全决定远程通道会不会成为新的失效入口。任一模块的宣传成绩都不能自动证明其他模块达标。例如结构刚度提升并不等于热失控防护完成，通过某项电芯试验也不等于高压互锁与救援信息完备。阅读产品材料时，应按本页模块表逐项索证，而不是用单一故事线概括「新能源安全」。

## FAQ

### 电池安全与功能安全什么关系？

电池安全偏电芯、结构与热防护；功能安全规范电子电气失效时的安全反应。二者在 BMS、热管理与高压切断上交叉。

### 碰撞后救援要注意什么？

遵循厂商高压切断与救援手册，识别橙色高压部件，见高压安全页。

### CTB 如何影响安全设计？

电池参与车身传力，碰撞路径与维修边界变化，需整车级重新验证。

### 通过针刺试验是否等于绝对安全？

否。针刺等是滥用工况之一，需结合更多标准与整车验证，见电池安全基础。

### 网络安全算「安全体系」吗？

算。联网与 OTA 引入恶意威胁维度，与功能安全互补，见 R155。

### 从哪里开始？

先本页模块表定位，再进入对应链接；不要从单一短视频结论倒推整车。
