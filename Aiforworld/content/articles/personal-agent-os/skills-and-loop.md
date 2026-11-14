---
title: 技能加载与跨端闭环
summary: 技能可发现、可编排；闭环以回执为准，不以聊天结束为准。
order: 0
tech_ips:
  - personal-agent
series: personal-agent-os
part: 3
published_at: '2026-09-18'
---
## 技能

Personal Agent 通过 Skill 扩展能力：检索知识、调用编码助手、调度创作管线。技能需可发现、可审核、可限权。

## 闭环

一条可验收闭环至少包含：意图接入 → 任务引用 → 执行 → 回执 → 记忆提案。缺少回执的调用不算完成。

## 与本站 IP 的关系

- [Personal Agent](/techIP/personal-agent)：本系列所属能力品牌。
- [Skill 中台](/techIP/skill-platform)：组织侧技能供给。
- [编码 Agent](/techIP/coding-agents)：仓库内深度执行器，可由 Personal Agent 调度。
