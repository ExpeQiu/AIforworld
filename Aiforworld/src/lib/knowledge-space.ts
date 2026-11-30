import { logPortal } from "@/lib/portal-log";

export type SpaceRef = {
  site: string;
  ref: string;
};

export type SpaceDomain = {
  key: string;
  name: string;
  topic?: string;
};

export type SpaceSite = {
  id: string;
  name: string;
  kind: "cms" | "portal" | "wiki" | "resume" | "product";
  dir: string;
  port: number;
  public_url?: string;
  local_url?: string;
  role: string;
  collections?: string[];
  map_domains?: SpaceDomain[];
  domains?: SpaceDomain[];
  types?: string[];
  zones?: string[];
};

export type SpaceLayer = {
  id: string;
  name: string;
  role: string;
  site_ids: string[];
};

export type SpaceBridge = {
  id: string;
  title: string;
  from: SpaceRef;
  to: SpaceRef;
  note: string;
};

export type KnowledgeSpace = {
  id: string;
  name: string;
  slogan: string;
  version: string;
  updated: string;
  truth: string;
  layers: SpaceLayer[];
  sites: SpaceSite[];
  bridges: SpaceBridge[];
};

export const FALLBACK_KNOWLEDGE_SPACE: KnowledgeSpace = {
  id: "aiforworldspace",
  name: "AIforworld 知识空间",
  slogan: "AI改变所有",
  version: "1.1",
  updated: "2026-09-04",
  truth: "cmsai-sqlite",
  layers: [
    { id: "ops", name: "运营层", role: "库为真源。多站 schema、导入导出、Agent CLI。", site_ids: ["cmsai"] },
    {
      id: "portal",
      name: "门户层",
      role: "品牌入口、知识枢纽、系列内容、知识地图；原体系页已归档。",
      site_ids: ["aiforworld"],
    },
    {
      id: "wiki",
      name: "百科层",
      role: "领域深挖与 GEO 发布。",
      site_ids: ["ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"],
    },
    {
      id: "person",
      name: "履历层",
      role: "履历时间轴与主题板块，项目技能外链百科。",
      site_ids: ["resume"],
    },
  ],
  sites: [
    {
      id: "cmsai",
      name: "CMSai",
      kind: "cms",
      dir: "CMSai",
      port: 3020,
      local_url: "http://127.0.0.1:3020",
      role: "编辑真源与多站导出",
    },
    {
      id: "aiforworld",
      name: "Aiforworld",
      kind: "portal",
      dir: "Aiforworld",
      port: 3010,
      public_url: "https://www.aiforworld.cn",
      local_url: "http://127.0.0.1:3010",
      role: "品牌门户与系列内容入口",
      collections: ["hub", "techIP", "media", "docs", "articleSeries", "articles"],
      map_domains: [
        { key: "domain-agent", name: "Agent 工程" },
        { key: "domain-knowledge", name: "知识与检索" },
        { key: "domain-physical", name: "物理与出行 AI" },
      ],
    },
    {
      id: "ai-wiki",
      name: "人工智能知识库",
      kind: "wiki",
      dir: "AI-Wiki",
      port: 4321,
      public_url: "https://aiwiki.aiforworld.cn",
      role: "概念讲清 → 产品选型 → 企业落地",
      domains: [
        { key: "fundamentals", name: "基础范式", topic: "ai-fundamentals" },
        { key: "products", name: "产品选型", topic: "ai-products" },
        { key: "enterprise", name: "企业落地", topic: "ai-enterprise" },
      ],
    },
    {
      id: "autocar-wiki",
      name: "新能源汽车知识库",
      kind: "wiki",
      dir: "Autocar-Wiki",
      port: 4322,
      public_url: "https://autocar.aiforworld.cn",
      role: "看产品 × 懂技术",
      zones: ["产品专区", "技术专区"],
      domains: [
        { key: "adas", name: "智能驾驶", topic: "tech-adas" },
        { key: "battery", name: "电池系统", topic: "tech-battery" },
        { key: "edrive", name: "电驱系统", topic: "tech-edrive" },
        { key: "cockpit", name: "智能座舱", topic: "tech-cockpit" },
        { key: "safety", name: "安全设计", topic: "tech-safety" },
      ],
    },
    {
      id: "fanc-wiki",
      name: "Fanc Wiki",
      kind: "wiki",
      dir: "Fanc-Wiki",
      port: 4323,
      public_url: "https://fanc.aiforworld.cn",
      role: "宏观经济、资产定价与配置框架",
      zones: ["经济增长与周期", "通胀与商品", "货币与财政政策", "利率与信用", "估值与资产配置"],
      domains: [
        { key: "growth", name: "经济增长与周期", topic: "macro-growth" },
        { key: "inflation", name: "通胀与商品", topic: "macro-inflation" },
        { key: "policy", name: "货币与财政政策", topic: "macro-policy" },
        { key: "credit", name: "利率与信用", topic: "macro-credit" },
        { key: "allocation", name: "估值与资产配置", topic: "macro-allocation" },
      ],
    },
    {
      id: "os-wiki",
      name: "组织战略人才企业知识库",
      kind: "wiki",
      dir: "OS-Wiki",
      port: 4324,
      public_url: "https://oswiki.aiforworld.cn",
      role: "沉淀组织、战略、人才与企业的高价值认知",
      zones: ["组织与治理", "战略与决策", "人才与组织", "企业与经营"],
      domains: [
        { key: "organization", name: "组织与治理", topic: "organization" },
        { key: "strategy", name: "战略与决策", topic: "strategy" },
        { key: "talent", name: "人才与组织", topic: "talent" },
        { key: "company", name: "企业与经营", topic: "company" },
      ],
    },
    {
      id: "resume",
      name: "个人履历",
      kind: "resume",
      dir: "personal",
      port: 3011,
      public_url: "https://qiubin.aiforworld.cn",
      local_url: "http://127.0.0.1:3011",
      role: "时间轴与汽车/战略/AI产品/趋势板块，项目技能外链 Wiki",
      collections: ["profile", "stages", "projects", "boards"],
    },
  ],
  bridges: [
    {
      id: "agent-loop",
      title: "Agent 工程",
      from: { site: "aiforworld", ref: "hub/agent-systems" },
      to: { site: "ai-wiki", ref: "fundamentals" },
      note: "门户讲系统形态，Wiki 讲概念与落地",
    },
    {
      id: "rag-knowledge",
      title: "知识与检索",
      from: { site: "aiforworld", ref: "hub/rag-knowledge" },
      to: { site: "ai-wiki", ref: "enterprise" },
      note: "枢纽讲 RAG 资产，Wiki 讲企业知识落地",
    },
    {
      id: "geo-publish",
      title: "GEO 结构化发布",
      from: { site: "aiforworld", ref: "hub/geo-publishing" },
      to: { site: "ai-wiki", ref: "enterprise" },
      note: "枢纽讲策略，三 Wiki 共用 GEO 输出",
    },
    {
      id: "physical-ai",
      title: "物理与出行 AI",
      from: { site: "aiforworld", ref: "hub/physical-ai" },
      to: { site: "autocar-wiki", ref: "adas" },
      note: "门户讲范式，Autocar 讲车端五域",
    },
    {
      id: "auto-cockpit",
      title: "智能座舱",
      from: { site: "autocar-wiki", ref: "cockpit" },
      to: { site: "ai-wiki", ref: "products" },
      note: "座舱产品与通用 AI 产品交叉",
    },
    {
      id: "ai-capex",
      title: "AI 资本开支与资产定价",
      from: { site: "ai-wiki", ref: "products" },
      to: { site: "fanc-wiki", ref: "company" },
      note: "算力周期进入宏观与配置",
    },
    {
      id: "resume-knowledge",
      title: "企业知识库与问答助手",
      from: { site: "resume", ref: "projects/enterprise-knowledge-qa" },
      to: { site: "aiforworld", ref: "hub/rag-knowledge" },
      note: "履历项目外链 RAG 与知识资产",
    },
    {
      id: "resume-cockpit",
      title: "座舱知识助手",
      from: { site: "resume", ref: "projects/cockpit-assistant" },
      to: { site: "autocar-wiki", ref: "smart-cockpit" },
      note: "履历项目外链智能座舱",
    },
    {
      id: "resume-capex",
      title: "算力开支笔记",
      from: { site: "resume", ref: "projects/compute-capex-notes" },
      to: { site: "fanc-wiki", ref: "ai-hybrid-pricing-subscription-plus-service" },
      note: "履历项目外链算力开支与利率",
    },
    {
      id: "resume-eea",
      title: "电子电气架构地图",
      from: { site: "resume", ref: "projects/eea-domain-map" },
      to: { site: "autocar-wiki", ref: "eea-electrical-architecture" },
      note: "履历项目外链电子电气架构",
    },
    {
      id: "resume-skill-platform",
      title: "技能中台",
      from: { site: "resume", ref: "projects/skill-platform" },
      to: { site: "aiforworld", ref: "techIP/skill-platform" },
      note: "履历项目外链 Skill 中台",
    },
    {
      id: "resume-value-chain",
      title: "AI 价值链拆解",
      from: { site: "resume", ref: "projects/ai-value-chain-map" },
      to: { site: "fanc-wiki", ref: "vertical-agent-structural-traps" },
      note: "履历项目外链 AI 产业链",
    },
    {
      id: "resume-geo",
      title: "技术发布平台",
      from: { site: "resume", ref: "projects/geo-tech-platform" },
      to: { site: "aiforworld", ref: "hub/geo-publishing" },
      note: "履历项目外链 GEO 发布",
    },
    {
      id: "resume-geo-ops",
      title: "GEO分析与运营",
      from: { site: "resume", ref: "projects/geo-analysis-ops" },
      to: { site: "aiforworld", ref: "hub/geo-publishing" },
      note: "履历项目外链 GEO 分析与运营",
    },
    {
      id: "resume-physical-horizon",
      title: "物理 AI 前瞻",
      from: { site: "resume", ref: "projects/physical-ai-horizon" },
      to: { site: "aiforworld", ref: "hub/physical-ai" },
      note: "履历项目外链物理 AI 枢纽",
    },
  ],
};

export async function getKnowledgeSpace(): Promise<KnowledgeSpace> {
  const { fetchCmsKnowledgeSpace, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return FALLBACK_KNOWLEDGE_SPACE;
  try {
    return await fetchCmsKnowledgeSpace();
  } catch (err) {
    logPortal("warn", "knowledge_space_fallback", { err: String(err) });
    return FALLBACK_KNOWLEDGE_SPACE;
  }
}
