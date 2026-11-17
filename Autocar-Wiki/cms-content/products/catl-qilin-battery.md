---
title: 宁德时代麒麟电池
slug: catl-qilin-battery
core_takeaway: 宁德时代麒麟电池采用第三代 CTP 与大面积水冷，强调体积利用率与快充能力，供多家 OEM 旗舰纯电车型选用。
last_updated: '2026-07-20'
geo_publish: true
related:
  - battery-system
  - thermal-management
  - ctp-ctb
  - bms
  - dc-fast-charging
  - tech-battery
vault_source: products/catl-qilin-battery.md
type: product
domain: battery
schema_type: FAQPage
product_kind: tech
---
# 宁德时代麒麟电池

## 一句话定位

**麒麟电池**是宁德时代公开的第三代 CTP（Cell to Pack）集成方案品牌，以大面积冷却与结构优化提升体积利用率，面向需要高能量与快充能力的乘用车项目，由多家 OEM 选用或选配。

## 关键技术点

| 技术点 | 说明 |
|:---|:---|
| 集成代际 | 官方称第三代 CTP，减少模组中间结构，提高 pack 内体积利用率 |
| 热管理 | 强调电芯大面积 / 水冷板接触冷却，利于高倍率充放电温控 |
| 化学体系 | 可配套三元或磷酸铁锂等，具体以项目电芯 SKU 为准 |
| 能量与利用率 | 公开宣传侧重体积利用率与系统能量密度指标；数值因化学体系而异 |
| 快充协同 | 常与高功率直流桩、整车 800V 或高压架构、BMS 策略共同决定峰值充电 |
| 供应模式 | 电芯 / pack 方案向多品牌供应，非单一车企专属 |
| 与神行等 | 「神行」等侧重超充 LFP 等产品线；麒麟为 CTP 平台品牌，不宜混为一谈 |

## 适用边界 / 不是什么

- **适用**：CTP 热管理与体积利用率讨论、旗舰 BEV 电池方案对照、与刀片等 OEM 自研方案的百科对比。
- **不是**：CTB（Cell to Body）本身；也不是保证「同名即同规格」——不同车型电芯化学、容量与冷却回路可不同。
- **边界**：快充峰值受桩、线束、电芯 SOC/温度窗口与 BMS 限制；宣传峰值不等于日常平均充电功率。

## 与相邻 concepts 的映射说明

- [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]]：麒麟是供应商 CTP 产品实现。
- [[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]：大面积冷却是其公开差异点之一。
- [[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP / CTB]]：麒麟属 pack 级 CTP；CTB 还需车身结构一体化。
- [[PFwiki/Autocar-wiki/concepts/bms|BMS]]：快充与寿命策略由 BMS + 热管理共同执行。
- [[PFwiki/Autocar-wiki/concepts/dc-fast-charging|直流快充]]：解释桩端与车端匹配关系。

## FAQ

### 麒麟电池和神行超充电池有何区别？

公开定位上，神行等更强调特定化学 / 超充能力产品线；麒麟强调第三代 CTP 结构与冷却平台。同一品牌下可按项目组合，细节以宁德时代及车企发布为准。

### 麒麟是否等于 CTB？

不等于。麒麟是 CTP pack 方案；CTB 还要求电池与车身承载结构融合。见 [[PFwiki/Autocar-wiki/compare/ctp-vs-ctb|CTP vs CTB]]。

### 搭载麒麟就一定充电更快吗？

不一定。需同时满足电芯倍率、电压架构、充电口功率、桩功率与热管理能力。缺任一环节都会限流。

### 哪些车在用？

搭载名单随 OEM 发布变化，常见于部分旗舰纯电；应以宁德时代合作信息与车型配置表交叉核实。

### 与刀片电池如何对照？

刀片偏 OEM 自研 LFP 长电芯 CTP；麒麟为电池厂 CTP 平台，化学更灵活。二者是「结构集成思路」可对照，非简单替代关系。

## 相关链接

- [[PFwiki/Autocar-wiki/topics/tech-battery|电池技术专题]]
- [[PFwiki/Autocar-wiki/products/byd-blade-battery|比亚迪刀片电池]]
- [[PFwiki/Autocar-wiki/glossary/800v-architecture|800V 架构]]
- [[PFwiki/Autocar-wiki/guides/charging-tech-map|充电技术地图]]
