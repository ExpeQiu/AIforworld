---
title: IP-GEO
slug: cockpit-assistant
line: self
vendor: 自研
order: 1
stance: owned
period: 2023
role: 产品技术
audience: 座舱产品与一线同学
summary: 面向 GEO 的内容工程与多站点分发，包含 Geoweb 和 Techstore。
modules:
  - GEOflow
  - Geoweb
  - Techstore
boundary: GEOflow 把知识库、素材、提示词、生成任务、审核发布和站点分发串成一条内容链路。Geoweb 与 Techstore 是 IP-GEO 的子项目。
contribution: 用 GEOflow 仓库说明内容链路，并把 Geoweb、Techstore 收在同一项目下。
related: [knowledge-space]
skills: [product, delivery, orchestration]
wiki: []
page:
  featured: 4
  mark: "I /"
  category: GEO CONTENT SYSTEM
  headline: "把资料做成\n可发布的 GEO 内容。"
  description: 面向 GEO 的内容工程与多站点分发，包含 Geoweb 和 Techstore。GEOflow 把知识库、素材、生成、审核发布和站点分发串成可追踪的内容链路。
  action: 查看内容链路
  theme: cockpit
  note: 仓库说明写的是生成式引擎优化，以及向多个站点同步内容。
  principle: 可信资料要能管理、发布和追踪。
  explanation: IP-GEO 包含 Geoweb 和 Techstore。内容链路由 GEOflow 承接：知识库、素材库、提示词、AI 生成任务、审核发布、数据分析和多站点分发。仓库为 https://github.com/ExpeQiu/GEOflow 。
  badge: 两个子项目
  exploreNav: 使用示例
  guide:
    label: GEOFLOW
    title: 从资料到多站点内容。
    items:
      - { title: GEO工作流, text: 知识库支持切片和向量召回。生成任务经过审核后，同步到目标站点、WordPress、HTTP API 和远端静态页面。 }
      - { title: 技术发布平台, text: IP-GEO 的子项目。 }
      - { title: 技术IP货架, text: IP-GEO 的子项目。 }
    questions:
      - { q: IP-GEO 包含哪些子项目？, a: 包含 Geoweb 和 Techstore。内容工程与多站点分发对应仓库 GEOflow，地址 https://github.com/ExpeQiu/GEOflow 。 }
      - { q: 页面上的说明是实时生成的吗？, a: 不是。GEOflow 的链路摘自仓库 README，没有接入在线任务。Geoweb 与 Techstore 按项目结构列出。 }
  demo:
    kind: cockpit
    questions:
      - prompt: 它包含哪些子项目？
        answer: IP-GEO 包含 Geoweb 和 Techstore。GEOflow 负责把知识库和素材做成可生成、可审核、可发布并同步到多个站点的内容。
      - prompt: 内容可以发到哪里？
        answer: GEOflow 写明的渠道包括目标站点包、WordPress REST、通用 HTTP API 和远端静态页面。Geoweb 与 Techstore 是同一项目下的两个子项目。
    links:
      - { label: GEO工作流, href: /cockpit-assistant/geo-workflow }
      - { label: 技术发布平台, href: /cockpit-assistant/tech-publish }
      - { label: 技术IP货架, href: /cockpit-assistant/tech-ip-shelf }
---

IP-GEO 的项目说明来自 GEOflow 仓库 README。仓库地址 https://github.com/ExpeQiu/GEOflow 。
