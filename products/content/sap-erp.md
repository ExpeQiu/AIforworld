---
title: SAP ERP
slug: sap-erp
line: sap
vendor: SAP
order: 2
stance: contributed
period: 2017 — 2020
role: 实施与业务落地
audience: 整车销售 / 售后交付
summary: 订单、交货与物料主数据，落在整车销售或售后场景。
modules:
  - 销售订单
  - 交货
  - 物料主数据
boundary: 管订单、交货和物料能否对齐。不管客户培育，也不写财务模块百科。
contribution: 按订单到交货主路径做流程对照与上线验收，标出物料或交货卡点。
related: [sap-crm]
skills: [product, delivery]
page:
  mark: "ERP /"
  theme: erp
  category: ORDER TO DELIVERY / 企业实践
  headline: "让每一张订单，\n走向清晰的交付。"
  description: 围绕整车销售与售后场景，梳理订单、物料和交货的连接，定位业务链条中的卡点。
  journey: 沿订单到交货，逐段对照
  context: 商机转成订单后，交付仍依赖物料信息与交货流程的衔接。这项实践把流程对照和验收落到具体业务节点。
  steps:
    - title: 销售订单
      owner: ERP · 业务起点
      input: 整车销售或售后订单需求
      action: 对照订单到交货的业务主路径。
      output: 需要向后续环节传递的订单要求
      check: 订单信息能否支撑后续交货流程？
    - title: 物料对照
      owner: ERP · 主数据
      input: 订单对应的物料信息
      action: 核对物料口径，标出影响流程衔接的卡点。
      output: 订单与物料之间的对应关系
      check: 物料信息是否与订单要求一致？
    - title: 交货验收
      owner: ERP · 流程落地
      input: 具备交货条件的业务记录
      action: 沿订单到交货路径进行上线验收。
      output: 明确的交货流程与待解决问题
      check: 交货环节是否能接续订单，卡点是否被识别？
---

CRM 赢了商机之后，ERP 决定货能不能交出去。本页只保留覆盖范围。
