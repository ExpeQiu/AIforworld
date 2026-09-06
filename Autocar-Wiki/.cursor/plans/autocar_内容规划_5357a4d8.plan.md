---
name: Autocar 内容规划
overview: 调整 Autocar Wiki 内容框架为「产品专区（品牌+Top20 车型）」与「技术专区（五大技术域）」双区，以 concepts 为互链枢纽；落地 guide/content-plan.md（含 domain 五域迁移约定），本轮只写规划文档。
todos:
  - id: write-content-plan
    content: 新建 guide/content-plan.md：双区 IA、五域 50 页表、品牌+Top20、互链规范、TPD 映射
    status: completed
  - id: update-ops-readme
    content: 更新 guide/ops.md、content-schema.md、README（五域 + 双区导航约定）
    status: completed
  - id: slug-map-50
    content: 预填 scripts/slug-map.json（技术页 + 品牌 + Top20 + 域内具名技术产品）
    status: completed
isProject: false
---

# Autocar Wiki 内容框架与全面规划

## 已锁定决策

- **定位**：行业通用新能源汽车技术百科（中立），非主机厂口径站
- **站点双区框架**（本轮核心调整）：
  - **产品专区**：品牌页 + 销量 Top20 车型页
  - **技术专区**：五大技术域（智能驾驶 / 电池系统 / 电驱系统 / 智能座舱 / 安全设计）
- **互链枢纽**：所有品牌 / 车型 / 具名技术产品，必须 `related` 链到 **concepts**（及必要的 compare/glossary）
- **技术地图**：约 50 页概念/术语/对比/指南，挂在五大技术域下（**替代原三域 powertrain/intelligence/vehicle**）
- **素材**：可从 TPD-RAG-wiki 人工挖掘改写；不做自动 sync
- **站群**：总站入口 → Autocar；与 `wiki.aiforworld.cn` 分工

## 站点定位一句话

**Autocar Wiki** = 「看产品（品牌/爆款车型）× 懂技术（五大域概念网）」的新能源汽车知识地图。

---

## 信息架构（双区）

```mermaid
flowchart TB
  index["Wiki Index"]
  prodZone["产品专区"]
  techZone["技术专区"]
  index --> prodZone
  index --> techZone
  prodZone --> brands["品牌页"]
  prodZone --> top20["Top20 车型页"]
  brands --> top20
  techZone --> d1["智能驾驶 adas"]
  techZone --> d2["电池系统 battery"]
  techZone --> d3["电驱系统 e-drive"]
  techZone --> d4["智能座舱 cockpit"]
  techZone --> d5["安全设计 safety"]
  d1 --> concepts["concepts / glossary / compare / guide"]
  d2 --> concepts
  d3 --> concepts
  d4 --> concepts
  d5 --> concepts
  d1 --> namedTech["域内具名技术产品"]
  d2 --> namedTech
  d3 --> namedTech
  d4 --> namedTech
  d5 --> namedTech
  brands -->|"related"| concepts
  top20 -->|"related"| concepts
  namedTech -->|"related"| concepts
  top20 -->|"related"| namedTech
```

### 导航与 URL

| 专区 | 入口 | 内容 |
|:---|:---|:---|
| 产品专区 | `/products/` 或首页「产品」 | 品牌列表 + Top20 车型列表 |
| 技术专区 | `/topics/{domain-slug}/` | 五域入口；下列 concepts/glossary/compare/guides + 域内具名产品 |

五域 topic slug（替换现有 `nev-powertrain` 等）：

| domain | topic slug | 中文 |
|:---|:---|:---|
| adas | tech-adas | 智能驾驶 |
| battery | tech-battery | 电池系统 |
| edrive | tech-edrive | 电驱系统 |
| cockpit | tech-cockpit | 智能座舱 |
| safety | tech-safety | 安全设计 |

### 页面类型与放置

| type | 放哪 | 说明 |
|:---|:---|:---|
| product + `product_kind: brand` | 产品专区 | 品牌页：定位、技术标签、旗下车型（Top20 内） |
| product + `product_kind: model` | 产品专区 | Top20 车型；链品牌 + concepts + 域内技术产品 |
| product + `product_kind: tech` | **技术专区**对应域下 | 具名技术产品（FSD、刀片电池等），不当作品牌馆藏 |
| concept / glossary / compare / guide / thread | 技术专区 | 按 `domain` 五域归类 |
| topic | 技术专区 | 五域入口页 |

Frontmatter 演进（写入 content-plan / content-schema）：

```yaml
domain: adas | battery | edrive | cockpit | safety   # 技术页必填；车型/品牌用主技术标签或数组 tech_tags
product_kind: brand | model | tech                   # 仅 type=product
related: [slug...]                                   # 强制含 ≥1 个 concept
```

现有种子页的 `powertrain|intelligence|vehicle` 在实施写稿前 **迁移映射**：

| 旧 domain | 新 domain（默认） |
|:---|:---|
| powertrain | battery 或 edrive（按页题） |
| intelligence | adas 或 cockpit |
| vehicle | safety（架构/EEA/车身类） |

---

## Concepts 互链规范（强制）

每条边至少满足：

| 从 | 到 | 要求 |
|:---|:---|:---|
| 品牌页 | concepts | ≥3（该品牌最强技术标签对应概念） |
| 车型页 | concepts | ≥3；并链所属品牌 slug |
| 车型页 | 域内 tech 产品 | 有公开对应则链（如 SU7→澎湃座舱） |
| 域内 tech 产品 | concepts | ≥3 |
| concept | 相关车型/tech 产品 | 鼓励反向 related（形成网，非单向） |
| compare/guide | concepts | ≥3 |

首页与域入口展示「概念 ↔ 产品」双入口，避免产品区与技术区割裂。

---

## 第一部分：技术专区（约 50 页 + 五域入口）

技术专区 = 五域 topic + 概念网 + 每域 2 个具名 tech 产品（具名产品计入产品交付的 P4a，但**导航归属技术专区**）。

### 五域入口 topics（5，替换旧 3 topics）

`tech-adas` / `tech-battery` / `tech-edrive` / `tech-cockpit` / `tech-safety`

### 概念网清单（沿用原 50 页主体，domain 改为五域）

种子已有（迁移 domain 后保留 slug）：`battery-system`→battery，`electric-drive`→edrive，`adas-overview`→adas，`800v-architecture`→edrive，`nev-tech-map`→guide 可挂 safety 或跨域（`domain: safety`，文内链五域）。

P1–P3 页表示例归类（完整表写入 content-plan.md）：

- **battery**：bms、thermal-management、ctp-ctb、soc-soh、ctp-vs-ctb、battery-safety-basics、traction-battery-pack、dc-fast-charging（充电与电池强相关可放 battery）…
- **edrive**：electric-control-inverter、sic-power-device、400v-vs-800v、onboard-charger、range-extender、phev-vs-bev-vs-erev、v2g、charging-tech-map…
- **adas**：perception-stack、odd-…、lidar-vs-pure-vision、l2-vs-l3-boundary、adas-capability-map、planning-control、domain-controller、lidar、camera-vision、adas-sensor-suite、from-adas-to-robotaxi…
- **cockpit**：smart-cockpit、smart-cabin-os-choices、cockpit-ux-checklist、fota…
- **safety**：eea-…、functional-safety-iso26262、hv-safety、distributed-vs-centralized-eea、nev-safety-system-map、skateboard-platform、body-structure-nev、vehicle-ethernet、unece-r155、dedicated-ev-platform-vs-modified、software-defined-vehicle-arc…

（执行文档时给出 01–50 最终 domain 列，避免歧义页双挂。）

### 域内具名技术产品（10，导航在技术专区）

| 域 | slug | 中文 |
|:---|:---|:---|
| adas | tesla-fsd | 特斯拉 FSD |
| adas | huawei-ads | 华为 ADS |
| battery | byd-blade-battery | 比亚迪刀片电池 |
| battery | catl-qilin-battery | 宁德时代麒麟电池 |
| edrive | byd-eight-in-one-drive | 比亚迪八合一电驱 |
| edrive | huawei-driveone | 华为 DriveONE |
| cockpit | huawei-harmonyos-cockpit | 华为鸿蒙座舱 |
| cockpit | xiaomi-hyperos-auto | 小米澎湃座舱 |
| safety | ctb-cell-to-body | CTB 电池车身一体化 |
| safety | battery-safety-system | 动力电池安全系统（方案族） |

---

## 第二部分：产品专区（品牌 + Top20）

### 品牌页（约 10，由 Top20 覆盖品牌生成）

| slug | 中文 | Top20 关联车型（示例） |
|:---|:---|:---|
| brand-tesla | 特斯拉 | Model Y、Model 3 |
| brand-byd | 比亚迪 | 元 UP、宋 Pro/PLUS DM、海豚、海鸥、元 PLUS、元 UP DM-i |
| brand-geely | 吉利/银河 | 星愿、银河星舰 7、钛 7 |
| brand-leapmotor | 零跑 | A10、C10 EV |
| brand-xiaomi | 小米 | SU7 |
| brand-li-auto | 理想 | i6 |
| brand-wuling | 五菱 | 缤果 Pro |
| brand-mg | MG | MG4 EV |
| brand-changan | 长安启源 | Q05 |
| brand-deepal | 深蓝 | S05 EV |

写法：品牌技术标签（五域哪些强）→ 链 concepts → 下列 Top20 内车型；禁止品牌软文。

### Top20 车型（基准 2026-06 乘联会批发）

| 榜序 | slug | 中文 | 品牌 slug |
|:---|:---|:---|:---|
| 1 | tesla-model-y | Model Y | brand-tesla |
| 2 | geely-xingyuan | 吉利星愿 | brand-geely |
| 3 | tesla-model-3 | Model 3 | brand-tesla |
| 4 | byd-yuan-up | 元 UP | brand-byd |
| 5 | byd-song-pro-dm | 宋 Pro DM | brand-byd |
| 6 | byd-song-plus-dm | 宋 PLUS DM | brand-byd |
| 7 | leapmotor-a10 | 零跑 A10 | brand-leapmotor |
| 8 | byd-dolphin | 海豚 | brand-byd |
| 9 | byd-seagull | 海鸥 | brand-byd |
| 10 | mg4-ev | MG4 EV | brand-mg |
| 11 | changan-qiyuan-q05 | 启源 Q05 | brand-changan |
| 12 | byd-yuan-up-dmi | 元 UP DM-i | brand-byd |
| 13 | li-i6 | 理想 i6 | brand-li-auto |
| 14 | wuling-bingo-pro | 五菱缤果 Pro | brand-wuling |
| 15 | xiaomi-su7 | 小米 SU7 | brand-xiaomi |
| 16 | galaxy-starship-7 | 银河星舰 7 | brand-geely |
| 17 | geely-tai-7 | 钛 7 | brand-geely |
| 18 | byd-yuan-plus | 元 PLUS | brand-byd |
| 19 | deepal-s05-ev | 深蓝 S05 EV | brand-deepal |
| 20 | leapmotor-c10-ev | 零跑 C10 EV | brand-leapmotor |

季度换榜；落榜车型归档，品牌页同步更新车型列表。

---

## 交付节奏

| 期次 | 范围 | 验收 |
|:---|:---|:---|
| **P0** | 现网种子（需后续迁五域） | 已上线 |
| **P1** | 技术专区：五域入口 + GEO 骨架 concepts/compare/guide | 五域可导航；旧三域下线或 301 |
| **P2** | 技术专区概念补全 | ~45 技术页 |
| **P3** | threads + 互链封板 | 技术专区 ~50 |
| **P4a** | 技术专区：10 具名 tech 产品 | 每域 2 产品且链 concepts |
| **P4b** | 产品专区：10 品牌 + Top20 车型 | 品牌↔车型↔concepts 成网 |

P4 不阻塞 P1–P3；建议 **P4a 先于 P4b**（先有技术锚点再挂车型）。

---

## 实施时对现站的影响（写入 content-plan，本轮文档约定）

确认执行规划文档后，后续编码期需：

1. `content.config.ts` / `wiki.ts`：domain 改为五域；`TOPIC_DOMAINS` 换五 topic  
2. 种子 8 页 frontmatter 迁移；旧 topic URL 重定向  
3. 首页改为「产品专区 | 技术专区」双入口  
4. `product_kind` 区分 brand/model/tech  

**本轮（执行本计划时）只写 guide 与 slug-map，不改 Astro 代码、不写正文。**

---

## TPD 挖掘（保持）

- 竞品观察 → 品牌/车型  
- 技术点结构 → 五域 concepts（去品牌化）  
- 禁止 canonical 吉利口径直出  

## 本轮执行范围

1. 新建 [`guide/content-plan.md`](/Volumes/Lexar/git/02%20POC/Autocar-Wiki/guide/content-plan.md)  
2. 更新 [`guide/content-schema.md`](/Volumes/Lexar/git/02%20POC/Autocar-Wiki/guide/content-schema.md)、[`guide/ops.md`](/Volumes/Lexar/git/02%20POC/Autocar-Wiki/guide/ops.md)、[`README.md`](/Volumes/Lexar/git/02%20POC/Autocar-Wiki/README.md)  
3. 预填 [`scripts/slug-map.json`](/Volumes/Lexar/git/02%20POC/Autocar-Wiki/scripts/slug-map.json)

## 明确不做（本轮）

- 不批量写正文、不改线上站点代码  
- 不做 TPD 自动 sync、不做销量榜站  
- 不保留「三域」作为对外主导航（文档中标注废弃迁移）
