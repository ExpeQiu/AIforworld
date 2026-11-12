export type PracticeStep = { title: string; owner: string; input: string; action: string; output: string; check: string };
export type PracticeDesign = { mark: string; theme: string; category: string; headline: string; description: string; journey: string; context: string; steps: PracticeStep[] };
export const practices: Record<string, PracticeDesign> = {
  "sap-crm": {
    mark: "CRM /", theme: "crm", category: "CUSTOMER RELATIONSHIP / 企业实践",
    headline: "让客户信息，\n接上销售的下一步。",
    description: "围绕汽车经销商的客户主数据、线索与商机，连接网销、展厅与售后的业务口径。",
    journey: "从客户识别，到商机推进", context: "当不同业务团队用不同方式记录同一位客户，后续跟进就很难衔接。这项实践关注主数据规则、线索状态与上线验收。",
    steps: [
      { title: "客户主数据", owner: "CRM · 统一识别", input: "来自不同渠道的客户记录", action: "对照业务需求，明确客户字段与主数据规则。", output: "可供团队共同使用的客户信息口径", check: "同一客户的字段定义与识别规则是否一致？" },
      { title: "线索协同", owner: "CRM / DCC · 口径对齐", input: "渠道线索与跟进状态", action: "与 DCC 对齐线索状态和业务流转口径。", output: "可衔接的线索状态与跟进记录", check: "线索交接时，双方对状态的理解是否相同？" },
      { title: "商机推进", owner: "CRM · 业务验收", input: "需要继续推进的销售机会", action: "沿业务路径做需求对照和上线验收。", output: "与实际销售工作对应的商机流程", check: "业务人员能否沿约定路径完成跟进？" },
    ],
  },
  "sap-erp": {
    mark: "ERP /", theme: "erp", category: "ORDER TO DELIVERY / 企业实践",
    headline: "让每一张订单，\n走向清晰的交付。",
    description: "围绕整车销售与售后场景，梳理订单、物料和交货的连接，定位业务链条中的卡点。",
    journey: "沿订单到交货，逐段对照", context: "商机转成订单后，交付仍依赖物料信息与交货流程的衔接。这项实践把流程对照和验收落到具体业务节点。",
    steps: [
      { title: "销售订单", owner: "ERP · 业务起点", input: "整车销售或售后订单需求", action: "对照订单到交货的业务主路径。", output: "需要向后续环节传递的订单要求", check: "订单信息能否支撑后续交货流程？" },
      { title: "物料对照", owner: "ERP · 主数据", input: "订单对应的物料信息", action: "核对物料口径，标出影响流程衔接的卡点。", output: "订单与物料之间的对应关系", check: "物料信息是否与订单要求一致？" },
      { title: "交货验收", owner: "ERP · 流程落地", input: "具备交货条件的业务记录", action: "沿订单到交货路径进行上线验收。", output: "明确的交货流程与待解决问题", check: "交货环节是否能接续订单，卡点是否被识别？" },
    ],
  },
  "auto-scrm": {
    mark: "SCRM /", theme: "scrm", category: "RELATIONSHIPS & GROWTH / 企业实践",
    headline: "把一次触达，\n接成持续的客户关系。",
    description: "通过企微与公众号培育线索，再把关键状态回写 CRM，让私域运营与销售跟进能够接续。",
    journey: "从私域触达，到 CRM 接续", context: "私域运营和销售跟进分别存在于不同系统时，客户状态容易分叉。这项实践关注线索规则、标签口径与可验收的回写字段。",
    steps: [
      { title: "私域触达", owner: "SCRM · 企微 / 公众号", input: "进入私域的客户联系", action: "明确触达与培育范围，以及后续衔接所需的线索规则。", output: "可进入培育流程的线索", check: "触达信息是否能与后续跟进建立联系？" },
      { title: "线索培育", owner: "SCRM · 标签口径", input: "客户互动与培育信息", action: "约定标签定义与线索状态，保留可验收字段。", output: "含义明确的标签与线索状态", check: "运营与销售是否用相同口径理解标签？" },
      { title: "CRM 回写", owner: "CRM · 主数据与商机", input: "需要交给销售接续的线索状态", action: "验收私域线索回写，保持主数据和商机归属 CRM。", output: "可以衔接销售跟进的记录", check: "回写字段是否符合约定，是否避免形成两套状态？" },
    ],
  },
};
export function getPractice(slug: string): PracticeDesign | undefined { return practices[slug]; }
