# Autocar Wiki 内容规划

> 站点：https://autocar.aiforworld.cn  
> 定位：行业通用新能源汽车技术百科（中立）  
> 一句话：**看产品（品牌 / Top20 车型）× 懂技术（五大域概念网）**

本文是内容与信息架构的权威规划；写稿与改站以前先读本文与 [content-schema.md](content-schema.md)。

---

## 1. 双区框架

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
  techZone --> d3["电驱系统 edrive"]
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

| 专区 | 入口（目标） | 内容 |
|:---|:---|:---|
| 产品专区 | 首页「产品」+ `/products/` | 品牌 + 销量 Top20 车型 |
| 技术专区 | 首页「技术」+ `/topics/tech-*/` | 五大技术域：概念网 + 域内具名技术产品 |

**废弃**：对外主导航的旧三域（`powertrain` / `intelligence` / `vehicle` 与 `nev-powertrain` 等 topic）。种子页需迁移到五域（见 §6）。

---

## 2. 五大技术域

| domain | topic slug | 中文 |
|:---|:---|:---|
| `adas` | `tech-adas` | 智能驾驶 |
| `battery` | `tech-battery` | 电池系统 |
| `edrive` | `tech-edrive` | 电驱系统 |
| `cockpit` | `tech-cockpit` | 智能座舱 |
| `safety` | `tech-safety` | 安全设计 |

---

## 3. 页面类型与放置

| type | product_kind | 专区 | 说明 |
|:---|:---|:---|:---|
| topic | — | 技术 | 五域入口 |
| concept / glossary / compare / guide / thread | — | 技术 | 按 `domain` 归类 |
| product | `tech` | 技术 | 域内具名技术产品（FSD、刀片电池等） |
| product | `brand` | 产品 | 品牌页 |
| product | `model` | 产品 | Top20 车型页 |

Frontmatter 要点见 [content-schema.md](content-schema.md)。

---

## 4. Concepts 互链规范（强制）

| 从 | 到 | 要求 |
|:---|:---|:---|
| 品牌页 | concepts | ≥3（品牌最强技术标签） |
| 车型页 | concepts | ≥3 |
| 车型页 | 所属品牌 | 必须 |
| 车型页 | 域内 tech 产品 | 有公开对应则链 |
| 域内 tech 产品 | concepts | ≥3 |
| concept | 车型 / tech 产品 | 鼓励反向 related |
| compare / guide | concepts | ≥3 |

禁止产品专区与技术专区割裂：首页与域入口均展示「概念 ↔ 产品」双路径。

---

## 5. 技术专区：50 页清单

### 5.1 五域入口（#1–5）

| # | slug | type | domain | 期次 | 中文 |
|:---|:---|:---|:---|:---|:---|
| 1 | tech-adas | topic | adas | P1 | 智能驾驶 |
| 2 | tech-battery | topic | battery | P1 | 电池系统 |
| 3 | tech-edrive | topic | edrive | P1 | 电驱系统 |
| 4 | tech-cockpit | topic | cockpit | P1 | 智能座舱 |
| 5 | tech-safety | topic | safety | P1 | 安全设计 |

### 5.2 已有种子（#6–10，迁五域后保留 slug）

| # | slug | type | domain | 期次 | 中文 |
|:---|:---|:---|:---|:---|:---|
| 6 | battery-system | concept | battery | P0 | 电池系统 |
| 7 | electric-drive | concept | edrive | P0 | 电驱系统 |
| 8 | adas-overview | concept | adas | P0 | 智能驾驶辅助概览 |
| 9 | 800v-architecture | glossary | edrive | P0 | 800V 架构 |
| 10 | nev-tech-map | guide | safety | P0 | 新能源汽车技术地图 |

### 5.3 P1 GEO 骨架（#11–28）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 11 | bms | concept | battery | BMS |
| 12 | thermal-management | concept | battery | 热管理 |
| 13 | dc-fast-charging | concept | battery | 直流快充 |
| 14 | ctp-ctb | glossary | battery | CTP / CTB |
| 15 | soc-soh | glossary | battery | SOC / SOH |
| 16 | 400v-vs-800v | compare | edrive | 400V vs 800V |
| 17 | phev-vs-bev-vs-erev | compare | edrive | 插混 / 纯电 / 增程 |
| 18 | charging-tech-map | guide | edrive | 充电技术地图 |
| 19 | perception-stack | concept | adas | 感知栈 |
| 20 | odd-operational-design-domain | concept | adas | ODD |
| 21 | lidar-vs-pure-vision | compare | adas | 激光雷达 vs 纯视觉 |
| 22 | l2-vs-l3-boundary | compare | adas | L2 与 L3 边界 |
| 23 | adas-capability-map | guide | adas | 智驾能力地图 |
| 24 | eea-electrical-architecture | concept | safety | 电子电气架构 |
| 25 | functional-safety-iso26262 | concept | safety | 功能安全 ISO 26262 |
| 26 | hv-safety | concept | safety | 高压安全 |
| 27 | distributed-vs-centralized-eea | compare | safety | 分布式 vs 集中式 EEA |
| 28 | nev-safety-system-map | guide | safety | 新能源安全体系地图 |

### 5.4 P2 深度补全（#29–45）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 29 | onboard-charger | concept | edrive | 车载充电机 |
| 30 | electric-control-inverter | concept | edrive | 电控 / 逆变器 |
| 31 | range-extender | concept | edrive | 增程式动力 |
| 32 | sic-power-device | glossary | edrive | SiC 功率器件 |
| 33 | v2g | glossary | edrive | V2G |
| 34 | ctp-vs-ctb | compare | battery | CTP vs CTB |
| 35 | battery-safety-basics | guide | battery | 电池安全基础 |
| 36 | planning-control | concept | adas | 规划与控制 |
| 37 | domain-controller | concept | adas | 域控制器 |
| 38 | smart-cockpit | concept | cockpit | 智能座舱 |
| 39 | lidar | glossary | adas | 激光雷达 |
| 40 | fota | glossary | cockpit | FOTA |
| 41 | smart-cabin-os-choices | compare | cockpit | 座舱 OS 路线 |
| 42 | cockpit-ux-checklist | guide | cockpit | 座舱体验检查清单 |
| 43 | skateboard-platform | concept | safety | 滑板底盘 / 纯电平台 |
| 44 | body-structure-nev | concept | safety | 新能源车身结构 |
| 45 | vehicle-ethernet | glossary | safety | 车载以太网 |

### 5.5 P3 线索封板（#46–50）

| # | slug | type | domain | 中文 |
|:---|:---|:---|:---|:---|
| 46 | dedicated-ev-platform-vs-modified | compare | safety | 原生纯电平台 vs 油改电 |
| 47 | unece-r155 | glossary | safety | UNECE R155 |
| 48 | from-adas-to-robotaxi | thread | adas | 从 ADAS 到 Robotaxi |
| 49 | software-defined-vehicle-arc | thread | safety | 软件定义汽车演进 |
| 50 | camera-vision | glossary | adas | 视觉感知 |

合计 **50** 页（技术专区知识网，不含品牌 / Top20 / 域内具名 tech 产品）。

### 5.6 域内具名技术产品（P4a，导航在技术专区）

| domain | slug | 中文 | 建议 related concepts |
|:---|:---|:---|:---|
| adas | tesla-fsd | 特斯拉 FSD | adas-overview, l2-vs-l3-boundary, camera-vision |
| adas | huawei-ads | 华为 ADS | adas-overview, lidar-vs-pure-vision, odd-operational-design-domain |
| battery | byd-blade-battery | 比亚迪刀片电池 | battery-system, ctp-ctb, hv-safety |
| battery | catl-qilin-battery | 宁德时代麒麟电池 | battery-system, thermal-management, ctp-ctb |
| edrive | byd-eight-in-one-drive | 比亚迪八合一电驱 | electric-drive, electric-control-inverter |
| edrive | huawei-driveone | 华为 DriveONE | electric-drive, 800v-architecture |
| cockpit | huawei-harmonyos-cockpit | 华为鸿蒙座舱 | smart-cockpit, smart-cabin-os-choices |
| cockpit | xiaomi-hyperos-auto | 小米澎湃座舱 | smart-cockpit, cockpit-ux-checklist |
| safety | ctb-cell-to-body | CTB 电池车身一体化 | ctp-ctb, body-structure-nev, hv-safety |
| safety | battery-safety-system | 动力电池安全系统（方案族） | battery-safety-basics, hv-safety, bms |

`product_kind: tech`。`battery-safety-system` 写行业共性 + 多家公开方案对照，避免单品牌软文。

---

## 6. 旧三域迁移

| 旧 domain | 新 domain 默认 |
|:---|:---|
| powertrain | `battery` 或 `edrive`（按主题） |
| intelligence | `adas` 或 `cockpit` |
| vehicle | `safety` |

| 旧 topic URL | 新 topic URL |
|:---|:---|
| `/topics/nev-powertrain/` | `/topics/tech-battery/` 与 `/topics/tech-edrive/`（拆分，旧链 301 到 tech-battery） |
| `/topics/nev-intelligence/` | `/topics/tech-adas/`（座舱内容见 tech-cockpit） |
| `/topics/nev-vehicle/` | `/topics/tech-safety/` |

编码实施时改 `content.config.ts`、`wiki.ts`、首页双区入口；**本文档阶段不改代码**。

种子页建议 domain：

| slug | 新 domain |
|:---|:---|
| battery-system | battery |
| electric-drive | edrive |
| adas-overview | adas |
| 800v-architecture | edrive |
| nev-tech-map | safety |
| nev-powertrain / nev-intelligence / nev-vehicle | 删除或改为五域 topic 正文 |

---

## 7. 产品专区

### 7.1 品牌（约 10）

| slug | 中文 | Top20 关联车型 |
|:---|:---|:---|
| brand-tesla | 特斯拉 | Model Y、Model 3 |
| brand-byd | 比亚迪 | 元 UP、宋 Pro DM、宋 PLUS DM、海豚、海鸥、元 PLUS、元 UP DM-i |
| brand-geely | 吉利/银河 | 星愿、银河星舰 7、钛 7 |
| brand-leapmotor | 零跑 | A10、C10 EV |
| brand-xiaomi | 小米 | SU7 |
| brand-li-auto | 理想 | i6 |
| brand-wuling | 五菱 | 缤果 Pro |
| brand-mg | MG | MG4 EV |
| brand-changan | 长安启源 | Q05 |
| brand-deepal | 深蓝 | S05 EV |

写法：五域技术标签 → related concepts ≥3 → 列出 Top20 内车型；禁止软文。

### 7.2 销量 Top20 车型（基准 2026-06）

数据源：乘联会狭义乘用车批发（盖世汽车等汇总）。**每季度复核换榜**；落榜车型归档，品牌页同步更新。

| 榜序 | slug | 中文 | 品牌 |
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

候补：小米 YU7、小鹏 MONA M03、银河 E5、宏光 MINI EV、问界系列等。

车型页：`product_kind: model`；标注榜单快照月；related ≥3 concepts + 品牌；有公开对应则链 tech 产品。

---

## 8. 写作模板摘要

### 技术页（concept / glossary）

一句话定义 → 为什么重要 → 关键分层/矛盾表 → 边界 → FAQ（可选）→ related

### compare / guide

快速结论 → 对比表或路径表 → 选择建议 → FAQ ≥3 → related ≥3

### 品牌 / 车型 / tech 产品

一句话定位 → 关键技术点表（≥5，可核实）→ 映射 concepts → 边界 → FAQ ≥3 → `last_updated` + sources  
禁止：未标注日期的绝对化续航、竞品贬损、价格促销、销量站文风

---

## 9. 素材来源

编译层 Vault：`Document/autocar-wiki/`（概念 / 产品 / 对比 / 指南 / 主题），经 `cmsai vault import --site autocar-wiki` 进入 CMS。映射见 `architecture/vault-map.json`。

TPD-RAG-wiki 仅人工挖掘，禁止自动同步。根目录：`/Volumes/Lexar/git/14 database/TPD-RAG-wiki/wiki`

| TPD 路径 | 供给 Autocar |
|:---|:---|
| `04-市场情报/竞品观察/` | 品牌 / 车型主素材 |
| `02-技术洞察/技术点/` | 五域 concepts 结构与要点（**去品牌化**） |
| `05-政策法规/` | safety 域背景 |
| `01-方法论/` `03-发布资产/` | 默认不挖 |

规则：

- 禁止 TPD `authority: canonical` 吉利口径原样上公网  
- 参数二次核实官网 / 公开报道，写 `last_updated`  
- 可用 `tpd_rag` 检索定位，改写落入本仓 `content/`  
- `sources` 示例：`["tpd:竞品观察·比亚迪", "web:厂家官网"]`

粗映射：比亚迪系 → `竞品观察 · 比亚迪.md`；小米 → 小米；理想 → 理想；华为 ADS/座舱/DriveONE → 华为鸿蒙智行；吉利/银河车型 → 公开资料为主，TPD 技术点仅借鉴结构。

---

## 10. 交付节奏与验收

| 期次 | 范围 | 验收 |
|:---|:---|:---|
| P0 | 现网种子 | 已上线 |
| P1 | 五域入口 + GEO 骨架（约至 #28） | 五域可导航；旧三域下线或 301 |
| P2 | 概念补全（至 #45） | related 成网 |
| P3 | #46–50 + 互链封板 | 技术专区 50 页 |
| P4a | 10 具名 tech 产品 | 每域 2 产品且链 concepts |
| P4b | 10 品牌 + Top20 车型 | 品牌↔车型↔concepts 成网 |

建议 **P4a 先于 P4b**。P4 不阻塞 P1–P3。

全站目标规模约：**50（技术网）+ 10（tech 产品）+ 10（品牌）+ 20（车型）≈ 90 页**。

---

## 11. 后续编码清单（非本轮）

1. `domain` 枚举改为五域；`TOPIC_DOMAINS` 换五 topic  
2. 增加 `product_kind`；首页「产品专区 | 技术专区」  
3. 种子 frontmatter 迁移；旧 topic 301  
4. 按本期清单批量写稿并 `bash deploy.sh`

---

## 12. GEO Query 示例

- 400V 和 800V 区别 → `400v-vs-800v`  
- CTP 和 CTB → `ctp-vs-ctb` / `ctp-ctb`  
- L2 和 L3 区别 → `l2-vs-l3-boundary`  
- 刀片电池和麒麟电池 → 两 tech 产品 + concepts  
- Model Y 技术特点 → 车型页 + concepts  
- 宋 PLUS DM 是插混吗 → 车型页 + `phev-vs-bev-vs-erev`
