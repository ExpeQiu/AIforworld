export type WikiLink = {
  key: string;
  label: string;
  href: string;
  summary: string;
};

export type HeroCta = {
  label: string;
  href: string;
};

export type HubSection = {
  key: "hub" | "tech-ip";
  title: string;
  collection: "hub" | "techIP";
  group: "hub" | "tech-ip";
  visible: boolean;
  order: number;
};

export type PortalSettings = {
  name: string;
  slogan: string;
  description: string;
  keywords: string[];
  heroCtas: HeroCta[];
  wikiLinks: WikiLink[];
  hubSections: HubSection[];
};

export const DEFAULT_HUB_SECTIONS: HubSection[] = [
  { key: "hub", title: "知识枢纽", collection: "hub", group: "hub", visible: true, order: 1 },
  { key: "tech-ip", title: "能力 IP", collection: "techIP", group: "tech-ip", visible: true, order: 2 },
];

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  name: "Aiforworld",
  slogan: "AI改变所有",
  description:
    "Aiforworld 品牌门户：AI改变所有。连接 AI Wiki、Autocar Wiki、组织战略人才企业知识库，提供知识枢纽、系列内容与知识地图。",
  keywords: ["Aiforworld", "AI改变所有", "AI Wiki", "知识地图", "Agent", "GEO"],
  heroCtas: [
    { label: "进入知识枢纽", href: "/hub" },
    { label: "系列内容", href: "/articles" },
    { label: "知识地图", href: "/map" },
  ],
  hubSections: DEFAULT_HUB_SECTIONS,
  wikiLinks: [
    {
      key: "ai-wiki",
      label: "AI Wiki",
      href: "https://aiwiki.aiforworld.cn",
      summary: "通用 AI 概念、产品与工程实践",
    },
    {
      key: "autocar-wiki",
      label: "Autocar Wiki",
      href: "https://autocar.aiforworld.cn",
      summary: "汽车智能化与物理 AI 知识库",
    },
    {
      key: "fanc-wiki",
      label: "组织战略人才企业知识库",
      href: "https://oswiki.aiforworld.cn",
      summary: "沉淀组织、战略、人才与企业的高价值认知",
    },
  ],
};

export type MapSeedTechnique = {
  techniqueKey: string;
  name: string;
  description: string;
  keyInnovation?: string;
  coverImage?: string;
  order: number;
  parentId: string | null;
};

export type MapSeedDomain = {
  domainKey: string;
  name: string;
  order: number;
  backgroundImage?: string;
  techniques: MapSeedTechnique[];
};

export const DEFAULT_MAP_DOMAINS: MapSeedDomain[] = [
  {
    domainKey: "domain-agent",
    name: "Agent 工程",
    order: 1,
    backgroundImage:
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    techniques: [
      {
        techniqueKey: "t-loop",
        name: "Agent Loop",
        description: "感知—规划—行动—观察的核心循环与停止条件。",
        keyInnovation: "可中断、可恢复的会话状态机",
        order: 1,
        parentId: null,
      },
      {
        techniqueKey: "t-tools",
        name: "工具调用",
        description: "函数/MCP/浏览器等工具的统一调度与权限边界。",
        order: 2,
        parentId: null,
      },
      {
        techniqueKey: "t-memory",
        name: "记忆分层",
        description: "短期上下文、长期记忆与资产化召回。",
        order: 3,
        parentId: null,
      },
      {
        techniqueKey: "t-multi",
        name: "多 Agent",
        description: "角色分工、消息总线与 SOP 编排。",
        order: 4,
        parentId: null,
      },
      {
        techniqueKey: "t-harness",
        name: "Harness",
        description: "运行时注入、生命周期与可观测性。",
        order: 5,
        parentId: null,
      },
      {
        techniqueKey: "t-eval",
        name: "评测门禁",
        description: "任务成功率、轨迹质量与回归基线。",
        order: 6,
        parentId: null,
      },
    ],
  },
  {
    domainKey: "domain-knowledge",
    name: "知识与检索",
    order: 2,
    backgroundImage:
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
    techniques: [
      {
        techniqueKey: "k-chunk",
        name: "切分策略",
        description: "按语义与结构切分，降低噪声、提升召回精度。",
        order: 1,
        parentId: null,
      },
      {
        techniqueKey: "k-embed",
        name: "向量检索",
        description: "Embedding 与向量库检索管线。",
        order: 2,
        parentId: null,
      },
      {
        techniqueKey: "k-rerank",
        name: "重排",
        description: "交叉编码器/业务规则对候选结果再排序。",
        order: 3,
        parentId: null,
      },
      {
        techniqueKey: "k-cite",
        name: "引用溯源",
        description: "回答附带来源锚点，抑制幻觉。",
        order: 4,
        parentId: null,
      },
      {
        techniqueKey: "k-geo",
        name: "GEO 结构化",
        description: "面向生成式引擎的 Schema 与权威发布。",
        order: 5,
        parentId: null,
      },
      {
        techniqueKey: "k-wiki",
        name: "Wiki 管道",
        description: "文档同步、校验与多站发布。",
        order: 6,
        parentId: null,
      },
    ],
  },
  {
    domainKey: "domain-physical",
    name: "物理与出行 AI",
    order: 3,
    backgroundImage:
      "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
    techniques: [
      {
        techniqueKey: "p-world",
        name: "世界模型",
        description: "对物理动态的预测与规划表示。",
        order: 1,
        parentId: null,
      },
      {
        techniqueKey: "p-vla",
        name: "VLA",
        description: "视觉—语言—动作一体化策略。",
        order: 2,
        parentId: null,
      },
      {
        techniqueKey: "p-adas",
        name: "智能驾驶",
        description: "感知、规划与车载算力栈。",
        order: 3,
        parentId: null,
      },
      {
        techniqueKey: "p-cockpit",
        name: "智能座舱",
        description: "多模态交互与场景服务。",
        order: 4,
        parentId: null,
      },
      {
        techniqueKey: "p-eea",
        name: "电子电气架构",
        description: "域控与整车软件平台演进。",
        order: 5,
        parentId: null,
      },
      {
        techniqueKey: "p-safety",
        name: "安全与 ODD",
        description: "运行设计域与功能安全边界。",
        order: 6,
        parentId: null,
      },
    ],
  },
];

export function portalHref(
  collection: string,
  slug: string,
  opts?: { series?: string }
): string {
  if (collection === "hub") return `/hub/${slug}`;
  if (collection === "techIP") return `/techIP/${slug}`;
  if (collection === "media") return `/media/${slug}`;
  if (collection === "docs") return `/media#docs`;
  if (collection === "articleSeries") return `/articles/${slug}`;
  if (collection === "articles") {
    const series = (opts?.series || "").trim();
    if (series) return `/articles/${series}/${slug}`;
    return `/articles`;
  }
  return `/media`;
}
