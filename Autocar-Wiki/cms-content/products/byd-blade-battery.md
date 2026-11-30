---
title: 比亚迪刀片电池
slug: byd-blade-battery
core_takeaway: 比亚迪刀片电池采用长条形磷酸铁锂电芯 CTP 集成，强调针刺安全与 pack 体积利用率，广泛用于比亚迪系 BEV/PHEV。
last_updated: '2026-07-20'
geo_publish: true
related:
  - battery-system
  - ctp-ctb
  - bms
  - thermal-management
  - hv-safety
  - tech-battery
vault_source: products/byd-blade-battery.md
type: product
domain: battery
schema_type: FAQPage
product_kind: tech
---
# 比亚迪刀片电池

## 一句话定位

**刀片电池**是比亚迪以长条形磷酸铁锂（LFP）电芯为核心、采用 CTP（Cell to Pack）结构的动力电池方案品牌，强调体积利用率与结构性安全验证传播，广泛搭载于比亚迪系纯电与插混车型。

## 关键技术点

| 技术点 | 说明 |
|:---|:---|
| 化学体系 | 磷酸铁锂（LFP），循环寿命与成本结构相对有利；质量能量密度通常低于高镍三元 |
| 电芯形态 | 长薄「刀片」形电芯，利于阵列排布与结构参与 |
| 集成方式 | CTP：减少传统模组层级，电芯直接参与 pack 结构 |
| 安全传播 | 公开针刺等测试材料较多；测试条件与整包安全不能简单等同 |
| 热管理 | 与 pack 液冷 / 导热结构一体化设计，细节因代际而异 |
| 平台协同 | 与 e 平台、CTB 车身集成等路线衔接，见具体车型架构 |
| 电压平台 | 多数为 400V 级；部分新平台是否 800V 以车型规格为准 |

## 适用边界 / 不是什么

- **适用**：LFP + CTP 结构方案对照、比亚迪系车型电池技术标签解读、与三元 / 麒麟等方案的百科对照。
- **不是**：全行业统一的「最安全电池」结论；也不是所有比亚迪车型电芯规格完全相同的单一 SKU。
- **边界**：刀片是品牌与结构方案名；外供或其他厂商「类刀片」形态不等于同一产品。针刺演示不等于覆盖全部滥用工况。

## 与相邻 concepts 的映射说明

- [[PFwiki/Autocar-wiki/concepts/battery-system|电池系统]]：刀片落在电芯化学 + pack 集成的产品实现层。
- [[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP / CTB]]：刀片典型为 CTP；CTB 是进一步与车身地板一体化。
- [[PFwiki/Autocar-wiki/concepts/bms|BMS]]：电荷状态、均衡与保护策略仍由 BMS 执行，与结构安全互补。
- [[PFwiki/Autocar-wiki/concepts/thermal-management|热管理]]：充放电倍率、寿命与安全依赖冷却与保温设计。
- [[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]]：绝缘、接触器、碰撞断电等与 pack 结构并列。

## FAQ

### 刀片电池是否只有比亚迪能用？

「刀片电池」为比亚迪品牌命名。其他厂商可有 LFP CTP 长电芯方案，但命名与专利边界不同，不宜混称为刀片。

### 与三元锂电池比，续航一定更差吗？

同体积 / 同质量下 LFP 能量密度通常较低，但整车续航还取决于 pack 利用率、能耗与热管理。成本、循环与低温表现需分开评估。

### 刀片和 CTB 是什么关系？

刀片可先以 CTP pack 形式存在；CTB 在部分车型上将 pack 上盖与车身地板集成。见 [[PFwiki/Autocar-wiki/compare/ctp-vs-ctb|CTP vs CTB]]。

### 是否天然支持 800V 快充？

化学体系与电压架构是不同维度。800V 取决于整车高压架构与电芯倍率能力，需查具体车型，不可由「刀片」名称推断。

### 针刺通过就代表不会热失控吗？

公开针刺侧重特定滥用场景的传播材料；热失控风险还与碰撞、过充、内短路、热管理失效等相关，应结合整包安全系统理解。

## 相关链接

- [[PFwiki/Autocar-wiki/topics/tech-battery|电池技术专题]]
- [[PFwiki/Autocar-wiki/products/ctb-cell-to-body|CTB 电池车身一体化]]
- [[PFwiki/Autocar-wiki/products/battery-safety-system|动力电池安全系统]]
- [[PFwiki/Autocar-wiki/products/catl-qilin-battery|宁德时代麒麟电池]]
