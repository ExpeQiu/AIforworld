---
title: 企业AIGC平台
slug: knowledge-space
line: self
vendor: 自研
order: 4
stance: owned
period: 2025 —
role: 产品与架构
audience: 需要被检索和引用的品牌知识
summary: 创作与内容平台，包含 TPDHermes、cyberspaceAI、autocarwiki。
modules:
  - TPDHermes
  - cyberspaceAI
  - autocarwiki
boundary: TPDHermes 是主控 Agent，统一多模型路由、MCP 工具调用和知识库检索。cyberspaceAI 与 autocarwiki 是同一平台下的另外两个子项目。autocarwiki 对外发布在 autocar.aiforworld.cn。
contribution: TPDHermes 的说明来自该仓库 QUICKSTART，autocarwiki 的说明来自本工作区 Autocar Wiki。
related: [skill-platform, writing-agent, cockpit-assistant]
skills: [product, orchestration, distribution, delivery]
wiki:
  - { label: GEO 发布, site: aiforworld, type: hub, slug: geo-publishing }
page:
  featured: 2
  mark: "A /"
  category: CREATION PLATFORM
  headline: "一个平台，\n三个子项目。"
  description: 创作与内容平台，包含 TPDHermes、cyberspaceAI、autocarwiki。TPDHermes 统一多模型路由、MCP 工具和知识库检索。autocarwiki 发布新能源汽车技术知识。
  action: 查看子项目
  theme: skills
  note: 三个子项目分别是 TPDHermes、cyberspaceAI、autocarwiki。
  principle: 子项目分开做，从同一平台进入。
  explanation: TPDHermes 是主控 Agent，统一管理多模型路由、MCP 工具调用和知识库检索，并提供 Web UI 与 /api/v1。另外两个子项目是 cyberspaceAI 和 autocarwiki。autocarwiki 是新能源汽车技术 Wiki，把概念、技术选型和体系落地发布到 https://autocar.aiforworld.cn 。
  badge: 三个子项目
  exploreNav: 主题探索
  guide:
    label: ONE PLATFORM, THREE PROJECTS
    title: 三个子项目，从同一平台进入。
    items:
      - { title: TPDHermes, text: 主控 Agent。统一调度 OpenAI、Claude、DeepSeek 等模型，扩展 MCP 工具，并用 Chroma 做知识库检索。 }
      - { title: cyberspaceAI, text: AIGCplat 的子项目。 }
      - { title: autocarwiki, text: 新能源汽车技术 Wiki。概念讲清，再进入技术选型和体系落地，发布在 autocar.aiforworld.cn。 }
    questions:
      - { q: TPDHermes 提供什么入口？, a: Web UI 与 FastAPI。本地启动后前端在 3000，后端在 8000，业务 API 前缀是 /api/v1。 }
      - { q: 另外两个子项目是什么？, a: cyberspaceAI，以及 autocarwiki。autocarwiki 是新能源汽车技术 Wiki，公网地址是 https://autocar.aiforworld.cn 。 }
  demo:
    kind: knowledge
    topics:
      - name: TPDHermes
        label: CONTROL AGENT
        title: 多模型、工具与知识库
        text: 统一管理多模型路由、MCP 工具调用和知识库检索，提供 Web UI 和 API。
        links:
          - { label: TPDHermes 仓库, href: https://github.com/ExpeQiu/TPDHermes }
      - name: cyberspaceAI
        label: SUBPROJECT
        title: cyberspaceAI
        text: AIGCplat 下的子项目。
        links:
          - { label: 返回平台说明, href: /knowledge-space }
      - name: autocarwiki
        label: AUTO WIKI
        title: 新能源汽车技术 Wiki
        text: 概念讲清，再进入技术选型和体系落地。公网发布在 autocar.aiforworld.cn。
        links:
          - { label: Autocar Wiki, href: https://autocar.aiforworld.cn }
---

AIGCplat 包含 TPDHermes、cyberspaceAI、autocarwiki。TPDHermes 的说明来自仓库 QUICKSTART，autocarwiki 的说明来自 Autocar Wiki。
