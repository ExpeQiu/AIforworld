export const showcases = {
  "writing-agent": { name: "写作 Agent", mark: "W /", category: "WRITING & THINKING", headline: "让想法，\n长成一篇作品。", description: "从章节规划到逐段修订，把长文写作拆成可以推进、回看和接续的创作过程。", action: "探索写作流程", theme: "writing", note: "为需要按章节交付长文的作者设计。", principle: "好的写作，需要留出回看的空间。", explanation: "一次生成很难承载长文的全部判断。让规划、起草与修订拥有各自的位置，才能在推进章节时保留作品的整体方向。" },
  "knowledge-space": { name: "知识空间", mark: "K /", category: "A GARDEN OF CONNECTED IDEAS", headline: "让每一条知识，\n都有下一站。", description: "把内容整理成可以探索的主题，将概念、实践与应用连接起来，让知识持续积累，也更容易被找到。", action: "探索知识主题", theme: "knowledge", note: "面向需要被检索、理解与引用的知识。", principle: "知识的价值，也在彼此的连接里。", explanation: "CMSai 整理内容，门户提供入口，Wiki 展开概念，个人站记录实践。不同层次各司其职，让一条知识有清晰的来处和去向。" },
  "skill-platform": { name: "技能中台", mark: "S /", category: "COMPOSABLE CAPABILITIES", headline: "把能力沉淀下来，\n让任务组合起来。", description: "从散落的提示词到可发现、可审核、可编排的技能，为具体业务 Agent 提供运行时与能力目录。", action: "查看编排示例", theme: "skills", note: "面向编排 Agent 的研发与内容团队。", principle: "让每一种能力，都有清晰的接口。", explanation: "Router 选择能力，Loader 装载上下文，Executor 推进执行。将能力与具体任务分开，便于理解、替换和组合。" },
  "cockpit-assistant": { name: "座舱知识助手", mark: "C /", category: "ANSWERS WITH CONTEXT", headline: "从一个座舱问题，\n找到理解的起点。", description: "连接座舱场景与领域知识，在问题、回答和参考来源之间建立清晰路径。", action: "查看问答示例", theme: "cockpit", note: "面向座舱产品与一线同学的领域知识入口。", principle: "回答之外，保留继续理解的路径。", explanation: "助手负责检索与转述，领域知识由 Wiki 承载。让读者能从简短回答回到概念本身，判断信息是否适用于当前场景。" },
} as const;
export type ShowcaseSlug = keyof typeof showcases;
export function isShowcaseSlug(slug: string): slug is ShowcaseSlug { return Object.hasOwn(showcases, slug); }
