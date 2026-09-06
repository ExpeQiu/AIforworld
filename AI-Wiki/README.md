# aiwiki.aiforworld.cn

AI For World 个人知识 Wiki — 概念能讲清 → 产品能选型 → 企业能落地

生产域名：https://aiwiki.aiforworld.cn

## 快速开始

```bash
cp .env.example .env
npm install --cache ./.npm-cache
npm run sync      # 从 Document/wiki 同步
npm run dev       # http://localhost:4321
bash verify.sh    # lint + build + GEO 校验
```

## 脚本

| 脚本 | 说明 |
|:---|:---|
| `start.sh` / `stop.sh` | 本地 dev 生命周期 |
| `verify.sh` | 构建验证 |
| `deploy.sh` | rsync 部署腾讯云 |
| `scripts/geo-monthly-check.sh` | 月度 GEO 抽检清单 |

## 文档

- [guide/architecture.md](guide/architecture.md)
- [guide/deploy.md](guide/deploy.md)
- [wikiplan.md](wikiplan.md)

## 内容源

Obsidian：`Document/wiki/`（仅 `geo_publish: true` 同步）
