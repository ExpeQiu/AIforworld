# ADR-004 Aiforworld 运行时读 CMSai API

- 状态：已采纳
- 日期：2026-08-16
- 取代：对 Aiforworld 而言，[ADR-002](ADR-002-库为真源导出MD.md) 的「导出 MD 为运行时输入」不再适用

## 背景

门户列表依赖 `catalog.ts`，正文依赖 `content/*.md`，地图与品牌硬编码。CMS 只导出 MD 无法覆盖完整前台。

## 决策

Aiforworld 服务端 fetch CMSai `/api/public/aiforworld/*`。SQLite 仍是编辑真源。默认只返回已发布内容；草稿用 HMAC 预览 token。`CMS_MOCK_MODE=true` 或未配置 `CMS_API_URL` 时回退本地文件，保证 `verify.sh` 不依赖后台。

三座 Wiki 仍按 ADR-002 导出 Markdown。

## 理由

一次编辑即可驱动卡片、详情、地图与品牌，无需再改门户 TypeScript。

## 后果

联调需先起 CMSai。公开 API 用 `CMS_API_TOKEN`；素材文件 GET 不鉴权以便 `next/image`。发布后可选打门户 `/api/revalidate`。
