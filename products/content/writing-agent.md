---
title: Personal Agent
slug: writing-agent
line: self
vendor: 自研
order: 2
stance: owned
period: 2024 —
role: 产品与编排
audience: 需要按章节交付长文的作者
summary: OpenClaw 与 Hermes 的编排中台。云端做协调，执行留在本机。
modules:
  - 超级 AI
  - 云端任务
  - 设备名册
  - 跨端路由
  - 审计
boundary: 云端协调器只放超级 AI、云端任务、设备名册、跨端路由和审计。智能体执行、知识库、技能和输出物在本机完整版。
contribution: 把 OpenClaw 与 Hermes 的跨端调度收成同一协调器，仓库为 Magentcenter。
related: [skill-platform, knowledge-space]
skills: [product, orchestration, delivery]
wiki:
  - { label: Agent 系统, site: aiforworld, type: hub, slug: agent-systems }
page:
  featured: 1
  mark: "A /"
  category: OPENCLAW AND HERMES
  headline: "云端协调，\n本机执行。"
  description: OpenClaw 与 Hermes 的编排中台。云端负责超级 AI、任务、设备名册、跨端路由和审计；执行、知识库、技能和输出物留在本机。
  action: 查看协调范围
  theme: writing
  note: 首页是超级 AI。控制台在工作区路径下，默认工作区是 cyber。
  principle: 云端只协调，不把执行搬上去。
  explanation: Personal Agent 的云端协调器存放超级 AI、云端任务、设备名册、跨端路由和审计。智能体执行、知识库、技能和输出物在本机完整版。仓库为 https://github.com/ExpeQiu/Magentcenter 。
  badge: 交互示例
  exploreNav: 使用示例
  guide:
    label: CLOUD COORDINATES
    title: 协调在云端，执行在本机。
    items:
      - { title: 超级 AI, text: 一句话只落到白名单服务：任务、知识库、技能、输出物、系统和多端。 }
      - { title: 设备名册, text: 未在控制台确认绑定的设备不接任务。已绑定端可以调用另一台设备上的智能体。 }
      - { title: 本机执行, text: OpenClaw 或 Hermes 在本机领取任务。知识库、技能和输出物不放进云端协调器。 }
    questions:
      - { q: 云端会替本机执行任务吗？, a: 不会。云端放超级 AI、云端任务、设备名册、跨端路由和审计。智能体执行、知识库、技能和输出物在本机完整版。 }
      - { q: 仓库在哪里？, a: GitHub 仓库是 Magentcenter，地址 https://github.com/ExpeQiu/Magentcenter 。本地目录是 AgentCenter。 }
  demo:
    kind: writing
    manuscriptTitle: 超级 AI 与控制台
    manuscriptNote: 云端协调，本机执行。
    chapters:
      - name: 超级 AI
        title: 一句话进入白名单服务
        text: 首页接受文字或按住说话，只落到任务、知识库、技能、输出物、系统和多端。
        detail: "固定说法与名册命中可直接建任务或跨端派发。认不出且未配置模型时追问。"
        links:
          - { label: 页面入口, href: /writing-agent/super-ai }
      - name: 名册
        title: 先绑定，再派发
        text: 设备名册来自扫描和绑定。未确认绑定的设备不接任务。
        detail: 控制台按设备名切换当前终端。node_id=auto 只选当前在线且已绑定该智能体的设备。
        links:
          - { label: 页面入口, href: /writing-agent/device-roster }
      - name: 本机
        title: 执行留在完整版
        text: 连接器装在跑 OpenClaw 或 Hermes 的机器上，负责心跳、领取任务和本机执行。
        detail: 个人知识库集中在云端 data/personalwiki。技能和输出物仍留在本机完整版。
        links:
          - { label: 页面入口, href: /writing-agent/local-runtime }
---

Personal Agent 编排 OpenClaw 与 Hermes。说明来自仓库 README，仓库地址 https://github.com/ExpeQiu/Magentcenter 。
