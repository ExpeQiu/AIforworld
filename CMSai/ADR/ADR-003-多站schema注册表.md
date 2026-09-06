# ADR-003 多站 schema 注册表

- 状态：已采纳
- 日期：2026-08-16

## 背景

三 Wiki 的 `content.config.ts` 枚举不同；门户只有 title/summary。

## 决策

在 `src/lib/schema/registry.ts` 按 `siteId` 注册 Zod，镜像各站 collection schema。保存与导出共用同一套校验。

## 理由

避免把 Autocar / Fanc 扩展字段做成并列宽表；`frontmatter` Json 承载站点差异，注册表保证写出的 MD 能过各站 lint。

## 后果

某站改 `content.config.ts` 时必须同步 registry，否则导出会被拦。
