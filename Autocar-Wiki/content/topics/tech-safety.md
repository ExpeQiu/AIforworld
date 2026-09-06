---
title: 安全设计
slug: tech-safety
type: topic
domain: safety
core_takeaway: EEA、功能安全、高压安全与车身结构共同构成新能源量产安全体系；「通过某碰撞测试」不等于全栈安全。
last_updated: '2026-07-20'
geo_publish: true
schema_type: TechArticle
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
---

# 安全设计

**一句话**：新能源安全是**多层共治**——碰撞结构、高压电气、功能安全（ISO 26262）、预期功能安全思维与网络安全（如 UNECE R155）缺一不可。

本域覆盖电子电气架构、功能安全、高压安全、滑板/纯电平台、车身结构、车载以太网与软件定义汽车演进。

---

## 本域覆盖什么

| 议题 | 典型问题 | 先读 |
|:---|:---|:---|
| 体系地图 | 安全分哪几层？ | [新能源安全体系地图](/guides/nev-safety-system-map/) |
| EEA | 分布式还是域集中？ | [EEA](/concepts/eea-electrical-architecture/)、[分布式 vs 集中式](/compare/distributed-vs-centralized-eea/) |
| 功能安全 | ASIL、安全目标是什么？ | [ISO 26262](/concepts/functional-safety-iso26262/) |
| 高压安全 | 绝缘、互锁、碰撞断电？ | [高压安全](/concepts/hv-safety/) |
| 结构与平台 | 油改电 vs 原生纯电？ | [滑板底盘](/concepts/skateboard-platform/)、[车身结构](/concepts/body-structure-nev/)、[原生 vs 油改电](/compare/dedicated-ev-platform-vs-modified/) |
| 网络与软件 | 网络安全法规、SDV？ | [UNECE R155](/glossary/unece-r155/)、[SDV 演进](/threads/software-defined-vehicle-arc/)、[车载以太网](/glossary/vehicle-ethernet/) |

跨域总导航也可读：[新能源汽车技术地图](/guides/nev-tech-map/)。

---

## 推荐阅读路径

1. **先看地图**：[nev-safety-system-map](/guides/nev-safety-system-map/) 建立分层。
2. **架构选型**：[eea-electrical-architecture](/concepts/eea-electrical-architecture/) → [distributed-vs-centralized-eea](/compare/distributed-vs-centralized-eea/)。
3. **功能与高压**：[functional-safety-iso26262](/concepts/functional-safety-iso26262/) + [hv-safety](/concepts/hv-safety/)。
4. **平台与结构**：[skateboard-platform](/concepts/skateboard-platform/) + [dedicated-ev-platform-vs-modified](/compare/dedicated-ev-platform-vs-modified/)。
5. **软件汽车线索**：[software-defined-vehicle-arc](/threads/software-defined-vehicle-arc/)。
6. **具名产品侧**：[CTB](/products/ctb-cell-to-body/)、[电池安全系统](/products/battery-safety-system/)（与电池域交叉）。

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
| CTB 电池车身一体化 | 结构与电池融合 | [/products/ctb-cell-to-body/](/products/ctb-cell-to-body/) |
| 动力电池安全系统 | 热失控等方案族 | [/products/battery-safety-system/](/products/battery-safety-system/) |

智驾侧安全（接管、MRM）请回 [tech-adas](/topics/tech-adas/)；电池热安全回 [tech-battery](/topics/tech-battery/)。

---

## FAQ

### 通过 C-NCAP 等高分就安全吗？

碰撞星级主要覆盖**结构与约束系统**等公开工况，不自动覆盖高压热失控、功能安全或网络安全。应用 [安全体系地图](/guides/nev-safety-system-map/) 分层理解。

### 油改电一定不安全吗？

不一定，但原生纯电平台在电池布置、碰撞传力与线束规划上通常更从容。对比见 [原生纯电平台 vs 油改电](/compare/dedicated-ev-platform-vs-modified/)。

### 中央计算架构是不是更先进所以更安全？

「先进」≠「更安全」。集中式利于软件，但必须配套冗余、分区与网安；见 [分布式 vs 集中式 EEA](/compare/distributed-vs-centralized-eea/)。

### 消费者能直接「看见」功能安全吗？

通常看不见 ASIL 等级本身，但能看见：故障提示是否清晰、降级是否可预期、OTA 是否说明影响范围。工程细节在 [ISO 26262](/concepts/functional-safety-iso26262/)。
