# aiwiki.aiforworld.cn

AI For World 个人知识 Wiki — 概念能讲清 → 产品能选型 → 企业能落地

生产域名：https://aiwiki.aiforworld.cn

## 快速开始

```bash
cp .env.example .env
npm install --cache ./.npm-cache
# 内容由 CMS 导出到 content/，构建不访问 Vault
bash verify.sh    # lint + 失败即停构建 + GEO 校验
npm run dev       # http://localhost:4321
```

## 内容路径

Vault 资料 → `cmsai vault import --site ai-wiki`（草稿）→ 审核发布 → `cmsai export --site ai-wiki` → `content/` → `npm run build`

Obsidian 对应 `Document/wiki/`（概念 / 产品 / 对比 / 指南 / 主题）。`cmsai vault map --site ai-wiki`。

`npm run sync` 仅为遗留对照，不纳入默认构建。

## 脚本

| 脚本 | 说明 |
|:---|:---|
| `start.sh` / `stop.sh` | 本地 dev 生命周期 |
| `verify.sh` | 构建验证（失败即停） |
| `deploy.sh` | rsync 部署腾讯云 |
| `scripts/geo-monthly-check.sh` | 月度 GEO 抽检清单 |

## 文档

- [guide/architecture.md](guide/architecture.md)
- [guide/deploy.md](guide/deploy.md)
- [wikiplan.md](wikiplan.md)
