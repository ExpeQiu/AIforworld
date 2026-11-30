---
title: 多方协同智能体平台
slug: skill-platform
line: self
vendor: 自研
order: 3
stance: owned
period: 2025 —
role: 产品负责人
audience: 编排 Agent 的研发与内容团队
summary: 本机桌面工作台，驱动应用从 TPCstore 添加。
modules:
  - 桌面工作台
  - 知识库
  - 技能市场
  - TPCstore
boundary: CPclaw 在授权目录里完成任务，审阅通过后才落盘。TPCstore 提供本机应用目录与契约；已验证的接入是本机源码连接，不含远程下载和正式交付。
contribution: 桌面宿主连接平台，并从本机 TPCstore 添加驱动应用。仓库为 CPclaw。
related: [writing-agent, knowledge-space]
skills: [product, orchestration, delivery]
wiki: []
page:
  featured: 3
  mark: "C /"
  category: DESKTOP AND TPCSTORE
  headline: "本机工作台，\n应用来自 TPCstore。"
  description: 本机桌面工作台。连接平台后聊天、引用知识库，并在授权目录里完成任务。驱动应用从 TPCstore 添加。
  action: 查看组成
  theme: knowledge
  note: 桌面侧栏进入聊天、知识库和技能市场。拓展应用读取本机 TPCstore。
  principle: 工作台执行，TPCstore 提供应用契约。
  explanation: CPclaw 是本机桌面宿主：通用多轮聊天、本地知识库与企业／个人 Wiki 引用，任务需指定绝对路径授权目录。TPCstore 是应用目录与契约来源，入口是「拓展 → 驱动应用 → 从 TPCstore 添加」。仓库为 https://github.com/ExpeQiu/CPclaw 。
  badge: 交互示例
  exploreNav: 使用示例
  guide:
    label: DESKTOP AND TPCSTORE
    title: 工作台在本机，应用目录在 TPCstore。
    items:
      - { title: 桌面工作台, text: 连接平台并登录后，使用多轮聊天、流式回复，以及本地历史。知识库可关联本地目录与企业／个人 Wiki。 }
      - { title: 授权任务, text: 新建任务要指定绝对路径授权目录。执行模式可暂存报告，审阅通过后才落盘。 }
      - { title: harness技能工作台, text: 从本机 TPCstore 根目录读取应用清单。已验证的例子是接入 CutPot，由宿主启动服务并打开编辑页。 }
    questions:
      - { q: TPCstore 会从远程下载应用吗？, a: 已写明的接入是选择本机 TPCstore 根目录并运行其校验。不含远程市场下载、签名更新和正式交付。 }
      - { q: 技能市场和 TPCstore 是同一个东西吗？, a: 不是。技能市场管理技能、场景专家、连接器和技能创作。TPCstore 提供驱动应用的目录与契约。 }
  demo:
    kind: skills
    tasks:
      - name: 工作台
        code: DESKTOP
        title: 在授权目录里完成任务
        steps:
          - { title: 登录, text: 设置中连接平台并登录，进入本地工作台 }
          - { title: 知识库, text: 选择当前对话的本地目录或 Wiki，并查看原文引用 }
          - { title: 审阅, text: 报告先暂存，审阅通过后才写入授权目录 }
        links:
          - { label: 页面入口, href: /skill-platform/desktop }
          - { label: 授权任务, href: /skill-platform/authorized-tasks }
      - name: TPCstore
        code: STORE
        title: 从本机目录添加驱动应用
        steps:
          - { title: 选目录, text: 拓展里选择可信的 TPCstore 根目录 }
          - { title: 校验, text: 读取应用清单，校验 schema、入口和路径 }
          - { title: 连接, text: 启动应用服务，复核后打开工作页 }
        links:
          - { label: 页面入口, href: /skill-platform/harness-bench }
---

CPclaw 的说明来自仓库用户指南与 TPCstore 接入记录。仓库地址 https://github.com/ExpeQiu/CPclaw 。
