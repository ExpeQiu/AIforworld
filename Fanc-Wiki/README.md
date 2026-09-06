# Fanc Wiki

宏观经济与投资 Wiki 的规划仓库。

定位：用知识图谱方式讲清宏观逻辑、资产定价与投资框架，形成一个适合人读、也适合搜索与大模型消费的结构化站点。

## 参考框架

本项目参考 `Autocar-Wiki` 的技术路线，保留其内容型知识库的优点：

- Astro 7 + Content Collections
- Tailwind CSS 4
- Pagefind 站内搜索
- GEO 输出：`llms.txt`、`api/profile.json`、`api/pages.json`
- Markdown 内容优先，静态生成部署

## 推荐信息架构

站点采用“双区结构”：

- 研究专区：五大研究域，承载 `topic`、`concept`、`compare`、`guide`、`thread`、`glossary`
- 资产专区：承载 `asset` 页面，聚焦大类资产、关键指数与代表性策略

五大研究域建议如下：

- `growth`：经济增长与周期
- `inflation`：通胀、商品与价格传导
- `policy`：货币政策、财政政策与央行框架
- `credit`：利率、信用、流动性与金融条件
- `allocation`：估值、风险偏好与资产配置

## 文档

- `guide/content-plan.md`：内容规划与首批页面清单
- `guide/content-schema.md`：Frontmatter 规范
- `guide/architecture.md`：技术架构与构建建议
- `guide/deploy.md`：腾讯云部署

## 生产

- 域名：https://fanc.aiforworld.cn
- 发布：`bash deploy.sh`（verify → rsync → `/opt/fanc-wiki/dist`）

## 建设顺序

1. 先定内容模型与命名规范
2. 再迁入 Astro 骨架与页面模板
3. 然后批量写入种子内容
4. 最后补 GEO、搜索与部署链路
