import type { CmsHubSection, CmsSite, CmsWikiLink } from "@/lib/cms-client";

export const SITE_NAME = "Aiforworld";

export const SITE_SLOGAN = "AI改变所有";

export const SITE_DESCRIPTION =
  "Aiforworld 品牌门户：AI改变所有。连接人工智能wiki、新能源汽车wiki、组织战略人才企业知识库，提供知识枢纽、系列内容与知识地图。";

export const SITE_KEYWORDS = [
  "Aiforworld",
  "AI改变所有",
  "人工智能wiki",
  "知识地图",
  "Agent",
  "GEO",
] as const;

export const WIKI_LINKS: CmsWikiLink[] = [
  {
    key: "ai-wiki",
    label: "人工智能wiki",
    href: process.env.NEXT_PUBLIC_AI_WIKI_URL || "https://aiwiki.aiforworld.cn",
    summary: "通用 AI 概念、产品与工程实践",
  },
  {
    key: "autocar-wiki",
    label: "新能源汽车wiki",
    href:
      process.env.NEXT_PUBLIC_AUTOCAR_WIKI_URL || "https://autocar.aiforworld.cn",
    summary: "汽车智能化与物理 AI wiki",
  },
  {
    key: "fanc-wiki",
    label: "组织战略人才企业知识库",
    href: process.env.NEXT_PUBLIC_FANC_WIKI_URL || "https://oswiki.aiforworld.cn",
    summary: "沉淀组织、战略、人才与企业的高价值认知",
  },
];

const ENV_HREF: Record<string, string | undefined> = {
  "ai-wiki": process.env.NEXT_PUBLIC_AI_WIKI_URL,
  "autocar-wiki": process.env.NEXT_PUBLIC_AUTOCAR_WIKI_URL,
  "fanc-wiki": process.env.NEXT_PUBLIC_FANC_WIKI_URL,
};

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL || "https://www.aiforworld.cn";
}

/** personal 履历站根地址 */
export function getResumeOrigin(): string {
  if (process.env.NEXT_PUBLIC_RESUME_URL) {
    return process.env.NEXT_PUBLIC_RESUME_URL.replace(/\/$/, "");
  }
  return process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3011"
    : "https://qiubin.aiforworld.cn";
}

/** 顶栏 about me：指向 personal 履历首页 */
export function getAboutMeHref(): string {
  return getResumeOrigin();
}

/** 顶栏产品：指向独立产品站 */
export function getProductsHref(): string {
  const configured = process.env.NEXT_PUBLIC_PRODUCT_URL || process.env.PRODUCT_PUBLIC_URL;
  if (configured) return configured.replace(/\/$/, "");
  return process.env.NODE_ENV === "development" ? "http://127.0.0.1:3012" : "https://pd.aiforworld.cn";
}

function applyWikiEnv(links: CmsWikiLink[]): CmsWikiLink[] {
  return links.map((link) => {
    const defaults = WIKI_LINKS.find(({ key }) => key === link.key);
    return {
      ...link,
      label: defaults?.label ?? link.label,
      summary: link.key === "fanc-wiki" ? defaults?.summary ?? link.summary : link.summary,
      href: ENV_HREF[link.key] || link.href,
    };
  });
}

export const DEFAULT_HUB_SECTIONS: CmsHubSection[] = [
  { key: "hub", title: "知识枢纽", collection: "hub", group: "hub", visible: true, order: 1 },
  { key: "tech-ip", title: "能力 IP", collection: "techIP", group: "tech-ip", visible: true, order: 2 },
];

export function defaultSiteSettings(): CmsSite {
  return {
    name: SITE_NAME,
    slogan: SITE_SLOGAN,
    description: SITE_DESCRIPTION,
    keywords: [...SITE_KEYWORDS],
    heroCtas: [
      { label: "进入知识枢纽", href: "/hub" },
      { label: "内容", href: "/articles" },
      { label: "知识地图", href: "/map" },
    ],
    wikiLinks: applyWikiEnv(WIKI_LINKS),
    hubSections: DEFAULT_HUB_SECTIONS,
  };
}

export async function getSiteSettings(): Promise<CmsSite> {
  const { fetchCmsSite, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return defaultSiteSettings();
  try {
    const site = await fetchCmsSite();
    return {
      ...site,
      wikiLinks: applyWikiEnv(site.wikiLinks.length ? site.wikiLinks : WIKI_LINKS),
      hubSections: site.hubSections?.length ? site.hubSections : DEFAULT_HUB_SECTIONS,
    };
  } catch (err) {
    console.warn("[site] cms fallback", err);
    return defaultSiteSettings();
  }
}
