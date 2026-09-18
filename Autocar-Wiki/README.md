# Autocar Wiki

新能源汽车技术 Wiki — 概念讲清 → 技术选型 → 体系落地  
生产域名：https://autocar.aiforworld.cn

**定位**：三库中的 **技术发布平台**。可公开正文以本仓库 `content/` 为唯一真源。

| 库 | 角色 |
|:---|:---|
| myKW | 吉利专用（内部，不发布） |
| HermesCenter/技术推广 | 汽车行业知识工作台 |
| **本仓库** | 对外发布（本站） |

**内容框架**：产品专区（品牌 + Top20 车型）× 技术专区（五大技术域），以 concepts 互链。详见 [guide/content-plan.md](guide/content-plan.md)。

## 同机三站点

| 服务 | 域名 | 本仓库 |
|:---|:---|:---|
| 总站入口 | `www.aiforworld.cn` | 否 |
| 技术 Wiki | `wiki.aiforworld.cn` | 否 |
| Autocar Wiki | `autocar.aiforworld.cn` | 是 |

均部署于 `111.230.58.40`，Nginx 按域名分流。

## 快速开始

```bash
cp .env.example .env
npm install --cache ./.npm-cache
bash verify.sh          # lint + build + GEO
bash start.sh           # http://localhost:4321
```

内容以仓库 `content/` 为准（CMS 导出）。正式导入：`cmsai vault import --site autocar-wiki`。Obsidian 对应 `Document/autocar-wiki/`。`npm run sync` 仅为遗留对照，不纳入默认构建。

## 脚本

| 脚本 | 说明 |
|:---|:---|
| `start.sh` / `stop.sh` | 本地 dev 生命周期 |
| `verify.sh` | 构建验证 |
| `deploy.sh` | rsync 部署腾讯云 `/opt/autocar-wiki/dist` |

## 文档

- [guide/content-plan.md](guide/content-plan.md) — **内容规划（双区 / 五域 / Top20）**
- [guide/content-schema.md](guide/content-schema.md) — Frontmatter
- [guide/deploy.md](guide/deploy.md) — 腾讯云部署
- [guide/architecture.md](guide/architecture.md)
- [guide/ops.md](guide/ops.md)
