---
title: 分布式 vs 集中式 EEA
slug: distributed-vs-centralized-eea
core_takeaway: 分布式 ECU 成熟但线束重、软件耦合供应商；域控/中央集中利于 SDV 与 OTA，但对算力、车载网络、功能安全与网安要求更高。演进是光谱，不是开关。
last_updated: '2026-07-20'
geo_publish: true
related:
  - eea-electrical-architecture
  - functional-safety-iso26262
  - vehicle-ethernet
  - software-defined-vehicle-arc
  - domain-controller
  - nev-safety-system-map
  - tech-safety
  - fota
vault_source: compare/distributed-vs-centralized-eea.md
type: compare
domain: safety
schema_type: FAQPage
---
# 分布式 vs 集中式 EEA

**快速结论**：从「很多小 ECU」到「域控制器 / 中央计算 + 区域控制」是为了**软件定义与线束治理**；集中不等于一个芯片包打天下，安全与冗余必须重做。

底座概念：[[PFwiki/Autocar-wiki/concepts/eea-electrical-architecture|EEA]]；演进：[[PFwiki/Autocar-wiki/threads/software-defined-vehicle-arc|SDV 线索]]。

---

## 核心对比

| 维度 | 分布式 | 域集中 / 中央+区域 |
|:---|:---|:---|
| ECU 数量 | 多（功能点对点） | 少（域控/中央）+ 区域控制器 |
| 线束 | 复杂、重量与装配成本高 | 有望 eth 骨干 + 区域减少铜线 |
| 软件迭代 | 供应商 ECU 各自为政 | 更易整车 OTA 与平台化 |
| 功能安全 | 模块边界清晰、接口多 | 跨域耦合，需新的安全架构 |
| 网络安全 | 攻击面分散 | 中央节点价值高，需分区与 R155 等治理 |
| 故障影响 | 局部功能失效为主 | 设计不好会放大单点故障 |
| 开发组织 | 按件采购整合 | 需要强软件与系统工程能力 |

网络层：[[PFwiki/Autocar-wiki/glossary/vehicle-ethernet|车载以太网]]；域控：[[PFwiki/Autocar-wiki/concepts/domain-controller]]。

---

## 实际落地是光谱

多数量产车处于中间态，例如：

- 智驾域高算力集中，车身仍较分布；
- 座舱域独立 SoC，与智驾分离；
- 「准中央」+ 多个区域控制器。

因此对比两车时，问的是：**骨干网络、OTA 范围、冗余电源/通信**，而不是广告里的「中央计算」四字。

---

## 选型 / 解读建议

| 你关心 | 更应追问 |
|:---|:---|
| OTA 体验 | 哪些域可远程升级？失败如何回滚？见 [[PFwiki/Autocar-wiki/concepts/fota|FOTA]] |
| 可靠性 | 关键路径是否双电源/双通道？ |
| 维修成本 | 域控损坏是否导致「大总成」更换？ |
| 智驾升级 | 算力头空间与传感器接口是否预留？ |

---

## FAQ

### 中央计算是否等于一个芯片搞定全车？

不是。通常仍有区域控制器、传感器侧 ECU、网关与冗余设计。

### 迁移到集中式最大风险是什么？

单点故障、网络安全、以及功能安全证据链重构。见 [[PFwiki/Autocar-wiki/concepts/functional-safety-iso26262|ISO 26262]]、[[PFwiki/Autocar-wiki/glossary/unece-r155|UNECE R155]]。

### 与智驾算力关系？

高阶 ADAS 是集中化的强驱动力，但不自动等于整车已中央化。

### 消费者能感知吗？

主要体现在 OTA 频率、跨域功能一致性、故障时的降级体验，而非拆开看到几块板。

### 分布式是不是过时了？

在成本敏感、功能稳定的子系统里仍然合理；「过时」是营销词，系统工程看适配。
