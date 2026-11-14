---
title: 公众号体长文样例
summary: 用于 Mock 验收的自由结构样例，不替代系列主线论述。
subtitle: H1 + 副标题 + 封面 + 多章节 + 配图
image: >-
  https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80
order: 0
tech_ips:
  - personal-agent
series: personal-agent-os
part: 99
published_at: '2026-11-07'
---
开场不绑定固定模板。这一篇只验证门户能否正确渲染公众号常见结构。

## 第一章：从对话到工作台

聊天窗口适合偶发问答；个人工作流需要可延续的身份、记忆与技能边界。

### 小节：身份

身份不是一句 system prompt，而是可版本化的主体描述。

### 小节：记忆

记忆需要写入、召回与纠偏路径，而不是无限堆上下文。

## 第二章：画面与引用

下面是正文配图（外链示例）：

![电路板特写示意](https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=960&q=80)

> 验收信号仍可作为章节内容出现，但不是整站强制结构。

## 第三章：清单与表格

- 副标题优先于摘要展示
- 封面取 frontmatter `image`
- 正文支持 `###` 与图片

| 能力 | 说明 |
|---|---|
| 多章节 | `##` / `###` |
| 配图 | Markdown `![]()` |
| 封面 | frontmatter `image` |
