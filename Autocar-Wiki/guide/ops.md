# 运营闭环

内容规划权威文档：[content-plan.md](content-plan.md)

## 双区与写稿节奏

| 专区 | 内容 | 期次 |
|:---|:---|:---|
| 技术专区 | 五域 concepts / compare / guide + 具名 tech 产品 | P1–P3、P4a |
| 产品专区 | 品牌 + Top20 车型 | P4b |

建议顺序：技术网骨架 → 域内 tech 产品 → 品牌/车型（先有概念锚点再挂产品）。

## 月度 GEO 验证

```bash
npm run geo:check
```

在 Perplexity / ChatGPT 抽检 Top Query 是否引用 `autocar.aiforworld.cn`。

## 季度车型榜复核

1. 查阅最新乘联会新能源车型批发销量 Top20  
2. 更新 [content-plan.md](content-plan.md) §7.2 与 `scripts/slug-map.json`  
3. 落榜车型：归档或 `geo_publish: false`；品牌页更新车型列表  
4. 新上榜：按 model 模板建页并互链 concepts  

## 内容扩展（五域）

| domain | 优先补强 |
|:---|:---|
| battery | BMS、热管理、CTP/CTB、快充 |
| edrive | 800V、电控、插混/增程对比 |
| adas | ODD、L2/L3、激光雷达 vs 纯视觉 |
| cockpit | 座舱 OS、FOTA、体验清单 |
| safety | EEA、功能安全、高压安全、R155 |

## TPD 素材挖掘

可从 `/Volumes/Lexar/git/14 database/TPD-RAG-wiki/wiki` 人工挖掘（竞品观察 → 品牌/车型；技术点 → 去品牌化 concepts）。  
**禁止**自动 sync、禁止 canonical 吉利口径直出。细则见 content-plan §9。

## 站群内链

- 总站：`https://www.aiforworld.cn`
- 技术 Wiki：`https://wiki.aiforworld.cn`
- 本站概念：`https://autocar.aiforworld.cn/concepts/{slug}/`
- 本站产品：`https://autocar.aiforworld.cn/products/{slug}/`

## 发布流程

```bash
# 编辑 content/ 后
bash verify.sh && bash deploy.sh
```

部署见 [deploy.md](deploy.md)。
