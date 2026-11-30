---
title: 电池系统
slug: tech-battery
core_takeaway: 电芯化学、结构集成、热管理与 BMS 共同决定续航、快充与安全上限；集成度越高，维修与平台绑定往往越强。
last_updated: '2026-07-20'
geo_publish: true
related:
  - battery-system
  - bms
  - thermal-management
  - dc-fast-charging
  - ctp-ctb
  - ctp-vs-ctb
  - battery-safety-basics
  - byd-blade-battery
  - catl-qilin-battery
vault_source: topics/tech-battery.md
type: topic
domain: battery
schema_type: TechArticle
---
# 电池系统

**一句话**：电池域不是「容量越大越好」，而是**电芯—结构—热—BMS**四层是否匹配目标工况（快充、寿命、安全、成本）。

本域覆盖动力电池包、结构集成（CTP/CTB）、热管理、直流快充与电池安全基础。

---

## 本域覆盖什么

| 议题 | 典型问题 | 先读 |
|:---|:---|:---|
| 系统总览 | pack 由哪些层构成？ | [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]] |
| 管理与状态 | SOC/SOH 为什么会「跳电」？ | [[PFwiki/Autocar-wiki/concepts/bms|BMS]]、[[PFwiki/Autocar-wiki/glossary/soc-soh|SOC / SOH]] |
| 热与快充 | 为什么冬天续航掉、快充掉功率？ | [[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]、[[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]] |
| 结构集成 | CTP 和 CTB 差在哪？ | [[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP / CTB]]、[[PFwiki/Autocar-wiki/compare/ctp-vs-ctb|CTP vs CTB]] |
| 安全 | 热失控防护看什么？ | [[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]]、[[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]] |

---

## 推荐阅读路径

1. **建立分层**：读 [[PFwiki/Autocar-wiki/concepts/battery-system]]，分清电芯、模组/无模组、pack、车身集成。
2. **理解「大脑」**：用 [[PFwiki/Autocar-wiki/concepts/bms]] + [[PFwiki/Autocar-wiki/glossary/soc-soh]] 理解续航显示与保护策略。
3. **对结构选型**：对照 [[PFwiki/Autocar-wiki/compare/ctp-vs-ctb]]；再链到安全域的 [[PFwiki/Autocar-wiki/concepts/body-structure-nev|车身结构]]。
4. **落到具名产品**：[[PFwiki/Autocar-wiki/products/byd-blade-battery|刀片电池]]、[[PFwiki/Autocar-wiki/products/catl-qilin-battery|麒麟电池]]、[[PFwiki/Autocar-wiki/products/ctb-cell-to-body|CTB 一体化]]。

---

## 关键矛盾

| 矛盾 | 一侧 | 另一侧 |
|:---|:---|:---|
| 能量密度 vs 安全/成本 | 高镍三元等 | LFP / 刀片等偏安全成本路线 |
| 快充倍率 vs 寿命 | 高功率峰值 | 析锂风险、循环衰减 |
| 集成度 vs 可维修性 | CTB 空间与刚度 | pack/车身耦合，售后更复杂 |
| 低温性能 vs 化学体系 | 加热与预热策略 | 化学本身低温窗口 |

---

## 域内具名技术产品

| 产品 | 要点标签 | 链接 |
|:---|:---|:---|
| 比亚迪刀片电池 | LFP、结构安全叙事 | [[PFwiki/Autocar-wiki/products/byd-blade-battery|/products/byd-blade-battery/]] |
| 宁德时代麒麟电池 | 高集成 CTP 族、热管理 | [[PFwiki/Autocar-wiki/products/catl-qilin-battery|/products/catl-qilin-battery/]] |
| CTB 电池车身一体化 | 结构融合 | [[PFwiki/Autocar-wiki/products/ctb-cell-to-body|/products/ctb-cell-to-body/]] |
| 动力电池安全系统 | 方案族对照 | [[PFwiki/Autocar-wiki/products/battery-safety-system|/products/battery-safety-system/]] |

---

## 与相邻域

- **电驱 / 充电**：[[PFwiki/Autocar-wiki/topics/tech-edrive]] — 电压平台与充电地图决定「电池能放出多大功率」。
- **安全**：[[PFwiki/Autocar-wiki/topics/tech-safety]] — 高压互锁、碰撞断电、功能安全与电池热失控共治。
- **产品专区**：车型页续航/电池容量须标注日期与工况（CLTC 等），禁止无出处绝对值。

---

## FAQ

### 看电池首先看容量还是化学体系？

两者都要看，但**使用场景优先**：通勤短途 + 家充，LFP 往往更划算；极端低温或对重量敏感，再权衡三元与热管理能力。详见 [[PFwiki/Autocar-wiki/concepts/battery-system]]。

### CTP/CTB 对用户日常有感吗？

更多体现在**空间、地板平整度、刚度与售后换包难度**，而非仪表盘某个数字。对比见 [[PFwiki/Autocar-wiki/compare/ctp-vs-ctb|CTP vs CTB]]。

### 为什么同容量车续航差很多？

电耗（风阻、质量、热管理策略）、工况标准、以及 BMS 保守策略都会拉开差距；不要只比 kWh。

### 快充「掉功率」正常吗？

常见。峰值功率只在 SOC/温度窗口内维持；窗口外由 BMS + 热管理限流，见 [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]]。
