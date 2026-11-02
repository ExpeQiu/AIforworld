import type { ShowcaseSlug } from "@/lib/product-showcase";

const guides = {
  "writing-agent": {
    label: "A WRITING RHYTHM", title: "每个阶段，都有明确的落点。",
    items: [["先定方向", "整理主题、读者与章节目标，让长文有可以推进的结构。"], ["逐章推进", "围绕当前章节起草，保留与全篇目标的联系。"], ["回看再修订", "对照章节目标调整内容，让下一轮写作接得上。"]],
    questions: [["它和一次性生成文章有什么不同？", "这里关注按章节推进的工作流：规划、起草与修订分别处理，通过章节状态接续上下文。示例用于介绍这一设计方式。"], ["现在可以直接提交写作任务吗？", "当前页面提供预设的流程演示，没有接入在线写作服务。可以切换三个阶段，查看各阶段的输入与内容变化。"]],
  },
  "knowledge-space": {
    label: "ONE KNOWLEDGE, DIFFERENT DOORS", title: "从整理到理解，每一层各司其职。",
    items: [["整理 / CMSai", "作为内容真源，承载结构化整理与发布管理。"], ["发现 / 门户", "通过主题与枢纽进入内容，找到值得继续探索的方向。"], ["理解 / Wiki", "围绕概念展开知识，再连接到应用与实践。"], ["实践 / 个人站", "记录具体工作、产品与项目，连接知识和行动。"]],
    questions: [["这里会重复发布各站的全部文章吗？", "产品页提供主题入口与体系说明。概念正文由对应 Wiki 承载，实践记录由个人站承载，避免多处复制同一份内容。"], ["应该从哪里开始探索？", "在主题导航中选择 AI 与创作、汽车与智能或知识与传播，点击具体产品或资料进入下一层。"]],
  },
  "skill-platform": {
    label: "CAPABILITY CONTRACT", title: "先明确能力，再组织执行。",
    items: [["可发现", "通过技能目录理解一项能力的用途与边界。"], ["可审核", "明确任务要求、上下文与预期输出，便于复查。"], ["可编排", "将技能接入具体业务流程，让能力可以替换和复用。"]],
    questions: [["技能中台会替代业务 Agent 吗？", "不会。它提供技能目录与运行时，具体业务 Agent 仍负责自己的任务与业务流程。"], ["示例能否直接执行任务？", "当前示例展示 Router、Loader、Executor 的分工，不会调用模型或执行任务。相关资料入口提供进一步的设计背景。"]],
  },
  "cockpit-assistant": {
    label: "FROM QUESTION TO CONTEXT", title: "把问题说具体，把依据留清楚。",
    items: [["明确问题", "从座舱产品或一线工作场景出发，说明需要理解的概念。"], ["阅读转述", "以简短回答建立理解，再判断是否需要补充上下文。"], ["回到来源", "继续阅读领域概念，核对知识范围与当前问题是否匹配。"]],
    questions: [["这是车机控制或驾驶助手吗？", "本页介绍的是面向座舱产品与一线同学的领域知识助手，范围是检索与转述，不提供车辆控制功能。"], ["示例回答来自实时检索吗？", "不是。当前内容是预设的产品说明，参考链接来自已有资料，用来展示继续阅读的路径。"]],
  },
} as const;

export function ProductGuide({ slug }: { slug: ShowcaseSlug; }) {
  const guide = guides[slug];
  return (
    <section className={`product-guide guide-${slug}`} id="use-cases">
      <div className="section-heading">
        <p className="eyebrow">{guide.label}</p>
        <h2>{guide.title}</h2>
      </div>
      <ol className="guide-items">{guide.items.map(([title, text], index) => <li key={title}>
        <span className="eyebrow">0{index + 1}</span>
        <h3>{title}</h3>
        <p>{text}</p>
      </li>)}</ol>
      <div className="product-faq">
        <h3>进一步了解</h3>
        <div>{guide.questions.map(([question, answer]) => <details key={question}>
          <summary>{question}</summary>
          <p>{answer}</p>
        </details>)}</div>
      </div>
    </section>
  );
}
