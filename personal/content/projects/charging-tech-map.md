---
title: 补能路径对照
slug: charging-tech-map
stage: physical-ai
period: 2023
highlight: false
role: 按使用场景整理补能路径与车端约束
deliverables:
  - 家充、公共交流、直流快充、换电与双向放电的对照地图
  - 车端 OBC、电池电流、电压平台与热管理约束说明
outcome: 形成可替换的补能导航，用来选路径，不替代具体车型的充电说明。没有把桩端铭牌功率写成实际充电功率。
updated_at: "2026-09-29"
evidence:
  - { title: "Autocar Wiki · 充电技术地图", href: "https://autocar.aiforworld.cn/guides/charging-tech-map/" }
  - { title: "Autocar Wiki · 直流快充", href: "https://autocar.aiforworld.cn/concepts/dc-fast-charging/" }
boards: [auto]
domain: edrive
skills: [domain-auto, judgment]
products: []
summary: 按场景整理慢充、快充、换电与车端约束，避免只比较充电桩铭牌功率。
wiki:
  - { label: 充电技术地图, site: autocar-wiki, type: guide, slug: charging-tech-map }
  - { label: 直流快充, site: autocar-wiki, type: concept, slug: dc-fast-charging }
  - { label: 400V 与 800V, site: autocar-wiki, type: compare, slug: 400v-vs-800v }
  - { label: 电驱专题, site: autocar-wiki, type: topic, slug: tech-edrive }
---

## 问题

讨论补能时容易只比桩端峰值千瓦数，车端充电机、电池允许电流、电压平台和温度限制被漏掉。

## 职责

本人负责把补能路径收成一张可对照的地图，并标出车、电池、线缆、协议与温度里谁是短板。不写单车充电曲线。

## 做法

按夜间家充、目的地交流、旅途快充、高压平台、换电和对外供电分场景。每一格只保留方式、常见约束和 Wiki 入口。

## 结果

实际功率按短板理解。地图留在 Autocar Wiki，履历只记录覆盖了哪些场景。
