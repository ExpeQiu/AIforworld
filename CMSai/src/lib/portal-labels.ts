/** 门户集合中文名（后台导航 / 筛选 / 概览） */
export const PORTAL_COLLECTION_LABELS: Record<string, string> = {
  hub: "枢纽主题",
  techIP: "能力 IP",
  media: "创意素材",
  docs: "门户文档",
  articleSeries: "系列",
  articles: "长文",
};

export function portalCollectionLabel(collection: string): string {
  return PORTAL_COLLECTION_LABELS[collection] || collection;
}

export function portalCollectionHref(collection: string): string {
  if (collection === "hub" || collection === "techIP") {
    return `/docs?collection=${collection}`;
  }
  if (collection === "articleSeries" || collection === "articles") {
    return `/content?collection=${collection}`;
  }
  if (collection === "media" || collection === "docs") {
    return collection === "docs" ? "/creative#docs" : "/creative";
  }
  return `/docs?collection=${collection}`;
}
