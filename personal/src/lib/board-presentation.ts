export const boardPresentations: Record<string, { label: string; title: string; description: string; path: string[]; question: string }> = {
  auto: { label: "AUTOMOTIVE / 汽车", title: "理解汽车，\n也理解围绕它的业务。", description: "从用户服务、经销商运营到企业数字化，沿真实业务路径连接汽车行业经验与产品实践。", path: ["用户与服务", "渠道与客户", "系统与协同"], question: "一段客户旅程，怎样贯穿运营、销售与服务？" },
  strategy: { label: "STRATEGY / 战略", title: "把增长问题，\n放回业务与产业之中。", description: "以客户运营、用户增长和数字化实践为入口，理解目标、业务约束与行动之间的关系。", path: ["理解问题", "形成判断", "连接行动"], question: "一个增长目标，需要怎样的业务与系统支撑？" },
  "ai-product": { label: "AI END TO END / AI 全链路", title: "从业务问题，\n到可以使用的 AI 应用。", description: "连接数据与知识、模型选型、产品自研、系统集成和应用推广，把实践经验沉淀为可复用能力。", path: ["业务与数据", "模型与应用", "交付与复用"], question: "怎样把 AI 能力接入现有的工作流程？" },
};
