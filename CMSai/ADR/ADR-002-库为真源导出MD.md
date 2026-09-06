# ADR-002 库为真源，导出 Markdown

- 状态：已采纳
- 日期：2026-08-16

## 背景

Aiforworld 与三 Wiki 当前以仓库 MD 为运行时输入。需要统一编辑，同时不改前台读库。

## 决策

CMSai SQLite 为编辑真源。发布动作为导出 MD 到各仓 `content/`，再触发本机 `verify.sh`。不自动 deploy，不写 git commit。

## 理由

前台 SSG / Next 读文件的契约保持不变；CMS 可做版本、审计、按站校验。导出失败（schema / related）不落盘。

## 后果

双写窗口：有人直接改仓内 MD 会与库漂移，需「从仓导入」对齐。Aiforworld 运行时改读 API，见 [ADR-004](ADR-004-门户读API.md)；Wiki 仍导出 MD。`catalog.ts` 仅作门户 Mock 回退。
