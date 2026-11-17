---
title: 安全设计
slug: tech-safety
core_takeaway: EEA、功能安全、高压安全与车身结构共同构成新能源量产安全体系；「通过某碰撞测试」不等于全栈安全。
last_updated: '2026-07-20'
geo_publish: true
related:
  - eea-electrical-architecture
  - functional-safety-iso26262
  - hv-safety
  - nev-safety-system-map
  - distributed-vs-centralized-eea
  - skateboard-platform
  - body-structure-nev
  - unece-r155
  - software-defined-vehicle-arc
vault_source: topics/tech-safety.md
type: topic
domain: safety
schema_type: TechArticle
---
# 安全设计

**一句话**：新能源安全是**多层共治**——碰撞结构、高压电气、功能安全（ISO 26262）、预期功能安全思维与网络安全（如 UNECE R155）缺一不可。

本域覆盖电子电气架构、功能安全、高压安全、滑板/纯电平台、车身结构、车载以太网与软件定义汽车演进。

---

## 本域覆盖什么

| 议题 | 典型问题 | 先读 |
|:---|:---|:---|
| 体系地图 | 安全分哪几层？ | [[PFwiki/Autocar-wiki/guides/nev-safety-system-map|新能源安全体系地图]] |
| EEA | 分布式还是域集中？ | [[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]]、[[PFwiki/Autocar-wiki/compare/distributed-vs-centralized-eea|分布式 vs 集中式]] |
| 功能安全 | ASIL、安全目标是什么？ | [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|ISO 26262]] |
| 高压安全 | 绝缘、互锁、碰撞断电？ | [[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]] |
| 结构与平台 | 油改电 vs 原生纯电？ | [[PFwiki/Autocar-wiki/concepts/skateboard-platform|滑板底盘]]、[[PFwiki/Autocar-wiki/concepts/body-structure-nev|车身结构]]、[[PFwiki/Autocar-wiki/compare/dedicated-ev-platform-vs-modified|原生 vs 油改电]] |
| 网络与软件 | 网络安全法规、SDV？ | [[PFwiki/Autocar-wiki/glossary/unece-r155|UNECE R155]]、[[PFwiki/Autocar-wiki/threads/software-defined-vehicle-arc|SDV 演进]]、[[PFwiki/Autocar-wiki/glossary/vehicle-ethernet|车载以太网]] |

跨域总导航也可读：[[PFwiki/Autocar-wiki/guides/nev-tech-map|新能源汽车技术地图]]。

---

## 推荐阅读路径

1. **先看地图**：[[PFwiki/Autocar-wiki/guides/nev-safety-system-map]] 建立分层。
2. **架构选型**：[[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture]] → [[PFwiki/Autocar-wiki/compare/distributed-vs-centralized-eea]]。
3. **功能与高压**：[[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262]] + [[PFwiki/Autocar-wiki/concepts/hv-safety]]。
4. **平台与结构**：[[PFwiki/Autocar-wiki/concepts/skateboard-platform]] + [[PFwiki/Autocar-wiki/compare/dedicated-ev-platform-vs-modified]]。
5. **软件汽车线索**：[[PFwiki/Autocar-wiki/threads/software-defined-vehicle-arc]]。
6. **具名产品侧**：[[PFwiki/Autocar-wiki/products/ctb-cell-to-body|CTB]]、[[PFwiki/Autocar-wiki/products/battery-safety-system|电池安全系统]]（与电池域交叉）。

---

## 关键矛盾

| 矛盾 | 一侧 | 另一侧 |
|:---|:---|:---|
| 集中算力 vs 单点风险 | OTA 与跨域体验 | 冗余与隔离设计成本 |
| 结构轻量化 vs 碰撞路径 | 铝/一体化压铸 | 维修经济性与零件可得性 |
| 高压快充 vs 绝缘/电弧风险 | 用户补能体验 | 设计与维保门槛 |
| 功能丰富 vs 安全证据 | 快速加功能 | ISO 26262 / 网安流程变长 |

---

## 域内具名技术产品（交叉）

安全域具名产品偏「结构/系统方案」：

| 产品 | 要点 | 链接 |
|:---|:---|:---|
| CTB 电池车身一体化 | 结构与电池融合 | [[PFwiki/Autocar-wiki/products/ctb-cell-to-body|/products/ctb-cell-to-body/]] |
| 动力电池安全系统 | 热失控等方案族 | [[PFwiki/Autocar-wiki/products/battery-safety-system|/products/battery-safety-system/]] |

智驾侧安全（接管、MRM）请回 [[PFwiki/Autocar-wiki/topics/tech-adas]]；电池热安全回 [[PFwiki/Autocar-wiki/topics/tech-battery]]。

---

## FAQ

### 通过 C-NCAP 等高分就安全吗？

碰撞星级主要覆盖**结构与约束系统**等公开工况，不自动覆盖高压热失控、功能安全或网络安全。应用 [[PFwiki/Autocar-wiki/guides/nev-safety-system-map|安全体系地图]] 分层理解。

### 油改电一定不安全吗？

不一定，但原生纯电平台在电池布置、碰撞传力与线束规划上通常更从容。对比见 [[PFwiki/Autocar-wiki/compare/dedicated-ev-platform-vs-modified|原生纯电平台 vs 油改电]]。

### 中央计算架构是不是更先进所以更安全？

「先进」≠「更安全」。集中式利于软件，但必须配套冗余、分区与网安；见 [[PFwiki/Autocar-wiki/compare/distributed-vs-centralized-eea|分布式 vs 集中式 EEA]]。

### 消费者能直接「看见」功能安全吗？

通常看不见 ASIL 等级本身，但能看见：故障提示是否清晰、降级是否可预期、OTA 是否说明影响范围。工程细节在 [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|ISO 26262]]。
