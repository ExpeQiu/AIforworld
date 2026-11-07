export type CatalogGroup = "hub" | "tech-ip";

export type CatalogItem = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  group: CatalogGroup;
};

export const GROUP_LABELS: Record<CatalogGroup, string> = {
  hub: "知识枢纽",
  "tech-ip": "能力 IP",
};

export const GROUP_PATH: Record<CatalogGroup, string> = {
  hub: "hub",
  "tech-ip": "techIP",
};

export const CATALOG: CatalogItem[] = [
  {
    slug: "agent-systems",
    title: "Agent 系统",
    subtitle: "从工具调用到多 Agent 协作",
    summary:
      "覆盖 Agent Loop、工具编排、记忆与停止条件，帮助团队把 AI 从对话做成可交付系统。",
    group: "hub",
    image:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "rag-knowledge",
    title: "RAG 与知识资产",
    subtitle: "检索增强与企业知识库",
    summary:
      "切分、向量检索、重排与引用溯源，让组织知识可被 Agent 稳定调用。",
    group: "hub",
    image:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "physical-ai",
    title: "Physical AI",
    subtitle: "从数字智能到物理世界",
    summary:
      "连接世界模型、机器人与车载智能，把 AI 能力落到可感知、可行动的场景。",
    group: "hub",
    image:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "geo-publishing",
    title: "GEO 发布",
    subtitle: "面向生成式引擎的结构化发布",
    summary:
      "用语义 HTML、JSON-LD 与权威事实源，让品牌信息在 AI 搜索中被准确引用。",
    group: "hub",
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "personal-agent",
    title: "Personal Agent",
    subtitle: "个人侧超级智能体",
    summary:
      "身份、长期记忆、技能加载与跨端闭环，把个人 Agent 做成可延续的操作系统。",
    group: "tech-ip",
    image:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "coding-agents",
    title: "编码 Agent",
    subtitle: "Cursor / Claude Code / Codex",
    summary:
      "对比主流编码助手的工作流、上下文工程与企业落地路径。",
    group: "tech-ip",
    image:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "harness-runtime",
    title: "Harness 运行时",
    subtitle: "会话、工具注入与生命周期",
    summary:
      "把模型调用封装为可观测、可中断、可复用的 Agent Harness。",
    group: "tech-ip",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "skill-platform",
    title: "Skill 中台",
    subtitle: "Router / Loader / Executor",
    summary:
      "技能可发现、可审核、可编排，让组织能力以 Skill 形式复用。",
    group: "tech-ip",
    image:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  },
  {
    slug: "automotive-ai",
    title: "汽车智能化",
    subtitle: "座舱 · 驾驶 · 电子电气",
    summary:
      "面向车企与供应链的 AI 技术叙事，与 Autocar Wiki 深度联动。",
    group: "tech-ip",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
  },
];

export function catalogHref(item: CatalogItem): string {
  return `/${GROUP_PATH[item.group]}/${item.slug}`;
}

export async function getCatalogByGroup(group: CatalogGroup): Promise<CatalogItem[]> {
  const { fetchCmsCatalog, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) {
    return CATALOG.filter((item) => item.group === group);
  }
  try {
    const items = await fetchCmsCatalog(group);
    return items.map((item) => ({
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle,
      summary: item.summary,
      image:
        item.image ||
        "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
      group: item.group,
    }));
  } catch (err) {
    console.warn("[catalog] cms failed", err);
    if ((process.env.NODE_ENV || "").toLowerCase() === "production") throw err;
    if (process.env.CMS_CONTENT_FALLBACK === "local") {
      return CATALOG.filter((item) => item.group === group);
    }
    throw err;
  }
}

export async function getCatalogBySlug(
  group: CatalogGroup,
  slug: string
): Promise<CatalogItem | undefined> {
  const items = await getCatalogByGroup(group);
  return items.find((item) => item.slug === slug);
}

export async function catalogToCards(group: CatalogGroup) {
  const items = await getCatalogByGroup(group);
  return items.map((item) => ({
    title: item.title,
    href: catalogHref(item),
    image: item.image,
    subtitle: item.subtitle,
  }));
}
