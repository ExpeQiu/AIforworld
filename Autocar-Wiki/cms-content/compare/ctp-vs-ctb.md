---
title: CTP vs CTB
slug: ctp-vs-ctb
core_takeaway: CTP 去模组化提升体积利用率；CTB 进一步与车身融合，刚度与空间更优，但维修与平台绑定更强。二者是集成层级差异，不是安全标签本身。
last_updated: '2026-07-20'
geo_publish: true
related:
  - ctp-ctb
  - battery-system
  - body-structure-nev
  - skateboard-platform
  - ctb-cell-to-body
  - hv-safety
  - byd-blade-battery
vault_source: compare/ctp-vs-ctb.md
type: compare
domain: battery
schema_type: FAQPage
---
# CTP vs CTB

**快速结论**：CTP 优化的是 **pack 内部集成**；CTB 优化的是 **电池与车身结构关系**。买车时把它当成平台工程选择，而不是「更安全」的同义词。

术语定义：[[PFwiki/Autocar-wiki/concepts/ctp-ctb|CTP / CTB]]；结构侧：[[PFwiki/Autocar-wiki/concepts/body-structure-nev|车身结构]]、[[PFwiki/Autocar-wiki/products/ctb-cell-to-body|CTB 产品]]。

---

## 核心对比

| 维度 | CTP（Cell to Pack） | CTB（Cell to Body） |
|:---|:---|:---|
| 集成层级 | 电芯（或大模组）直接进 pack，弱化/取消传统小模组 | pack 上盖或结构与车身地板深度融合，参与承载 |
| 体积利用率 | 高 | 通常更高，地板可更平 |
| 车身刚度 | 主要仍靠白车身 | 电池结构可贡献扭转刚度 |
| 维修 / 更换 | pack 相对独立，仍不便宜但边界清晰 | 与车身耦合强，维修策略更复杂 |
| 平台绑定 | 可跨车型共用 pack 家族 | 更绑定原生新能源平台 |
| 开发验证 | 侧重 pack 热/结构 | 叠加整车碰撞传力与密封路径 |
| 用户可感 | 续航/空间间接受益 | 空间、地板、刚度更明显 |

---

## 怎么选（工程与购车）

| 关注点 | 建议 |
|:---|:---|
| 空间与地板平整 | CTB / 深度集成平台更有优势叙事 |
| 售后与事故车残值 | 问清换包策略、是否结构件一体 |
| 安全 | 看热失控防护、高压切断、碰撞验证，**不要只看 CTP/CTB 缩写** |
| 与滑板底盘 | 常一起出现，但可分开理解：见 [[PFwiki/Autocar-wiki/concepts/skateboard-platform|滑板底盘]] |

---

## 常见误解

1. **CTP = CTB** — 否，层级不同。
2. **CTB 一定更安全** — 否，安全取决于设计与验证。
3. **有 CTB 就等于刀片电池** — 否，化学体系与集成形式正交；刀片见 [[PFwiki/Autocar-wiki/products/byd-blade-battery]]。

---

## FAQ

### CTP 和 CTB 是一回事吗？

不是。CTB 可视为在 CTP（或高集成 pack）之后，与车身结构更深度的融合形态。

### 哪种更安全？

不能仅凭集成形式判断；需看热失控抑制、排气路径、高压安全与碰撞传力。参见 [[PFwiki/Autocar-wiki/concepts/hv-safety|高压安全]]、[[PFwiki/Autocar-wiki/guides/battery-safety-basics|电池安全基础]]。

### 对用户有什么可感知差异？

更多是车内空间、地板、噪音振动与事故维修成本，而非日常「更好开」的单一指标。

### 和 800V 有关系吗？

可独立选型；高端平台常同时推进高集成与高电压，但是两条轴。

### 麒麟、刀片分别属于哪种？

以厂家公开结构表述为准：麒麟偏高集成 CTP 族叙事；刀片强调电芯与结构安全，CTB 是比亚迪 e 平台等结构路线的关键标签。分别见对应产品页。
