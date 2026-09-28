---
title: 软件定义汽车演进
slug: sdv-evolution
stage: physical-ai
period: 2023
highlight: false
role: 把架构集中化、车载网络与持续交付串成一条线索
deliverables:
  - 从分布式 ECU 到域控、再到中央计算的阶段对照
  - 安全与法规约束在演进路径上的位置
outcome: 形成一条可回看的演进线索。软件定义汽车不被写成「车机更好看」或功能清单变长。没有把它表述成已经完成的整车交付。
updated_at: "2026-09-29"
evidence:
  - { title: "Autocar Wiki · 软件定义汽车演进", href: "https://autocar.aiforworld.cn/threads/software-defined-vehicle-arc/" }
  - { title: "Autocar Wiki · 电子电气架构", href: "https://autocar.aiforworld.cn/concepts/eea-electrical-architecture/" }
boards: [auto]
domain: eea
skills: [domain-auto, judgment]
products: []
summary: 把电子电气集中化、以太网骨干和 OTA 收成一条线索，安全与合规留在路径上。
wiki:
  - { label: 软件定义汽车演进, site: autocar-wiki, type: thread, slug: software-defined-vehicle-arc }
  - { label: 电子电气架构, site: autocar-wiki, type: concept, slug: eea-electrical-architecture }
  - { label: 域控制器, site: autocar-wiki, type: concept, slug: domain-controller }
---

## 问题

软件定义汽车常被收成一句口号，架构集中、网络骨干、远程升级和合规各自独立，对不上。

## 职责

本人负责阶段对照：分布式控制器、域集中、中央计算分别改变什么，以及哪些边界不能靠软件越过。

## 做法

沿电子电气架构、域控制器和持续交付把线索接起来。可远程修复和分阶段释放记为可观察结果，硬件能力与认证记为边界。

## 结果

线索可检索。架构地图仍由电子电气项目维护，本页只记录演进顺序。
