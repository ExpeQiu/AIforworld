---
title: SAP CRM
slug: sap-crm
line: sap
vendor: SAP
order: 1
stance: contributed
period: 2017 — 2020
role: 实施与业务落地
audience: 经销商销售 / 网销 / 售后
summary: 汽车经销商客户主数据、线索与商机。不写模块手册。
modules:
  - 客户主数据
  - 线索
  - 商机
boundary: 收口客户主数据、线索状态和商机推进。不管私域触达，也不管订单能否交得出去。
contribution: 需求对照、主数据规则、与 DCC 口径对齐，以及上线验收。
related: [auto-scrm, sap-erp]
skills: [product, delivery, venture]
page:
  mark: "CRM /"
  theme: crm
  category: CUSTOMER RELATIONSHIP / 企业实践
  headline: "让客户信息，\n接上销售的下一步。"
  description: 围绕汽车经销商的客户主数据、线索与商机，连接网销、展厅与售后的业务口径。
  journey: 从客户识别，到商机推进
  context: 当不同业务团队用不同方式记录同一位客户，后续跟进就很难衔接。这项实践关注主数据规则、线索状态与上线验收。
  steps:
    - title: 客户主数据
      owner: CRM · 统一识别
      input: 来自不同渠道的客户记录
      action: 对照业务需求，明确客户字段与主数据规则。
      output: 可供团队共同使用的客户信息口径
      check: 同一客户的字段定义与识别规则是否一致？
    - title: 线索协同
      owner: CRM / DCC · 口径对齐
      input: 渠道线索与跟进状态
      action: 与 DCC 对齐线索状态和业务流转口径。
      output: 可衔接的线索状态与跟进记录
      check: 线索交接时，双方对状态的理解是否相同？
    - title: 商机推进
      owner: CRM · 业务验收
      input: 需要继续推进的销售机会
      action: 沿业务路径做需求对照和上线验收。
      output: 与实际销售工作对应的商机流程
      check: 业务人员能否沿约定路径完成跟进？
---

主机厂与经销商的客户数据长期散落在 DCC、展厅与售后。产品页只记边界和职责切片，配置项不进履历。
