/** 履历集合中文名（后台导航 / 筛选 / 概览） */
export const RESUME_COLLECTION_LABELS: Record<string, string> = {
  profile: "档案",
  stages: "时间轴",
  boards: "板块",
  skills: "技能",
  products: "产品",
  projects: "项目",
};

export function resumeCollectionLabel(collection: string): string {
  return RESUME_COLLECTION_LABELS[collection] || collection;
}

export function productPublicPath(slug: string) {
  return `/${slug}`;
}

export function productPublicUrl(slug: string) {
  const base = (process.env.PRODUCT_PUBLIC_URL || "https://pd.aiforworld.cn").replace(/\/$/, "");
  return `${base}/${slug}`;
}

/** 专页入口；docs 兜底 */
export function resumeCollectionHref(collection: string): string {
  if (collection === "profile") return "/profile";
  if (collection === "stages") return "/timeline";
  if (collection === "skills") return "/skills";
  if (collection === "boards" || collection === "projects") return "/projects";
  return `/docs?collection=${collection}`;
}

/** 履历前台公开路径（导出站） */
export function resumePublicPath(collection: string, slug: string): string {
  if (collection === "profile") return "/";
  if (collection === "stages") return `/stages/${slug}`;
  if (collection === "boards") return `/boards/${slug}`;
  if (collection === "skills") return `/skills/${slug}`;
  if (collection === "projects") return `/projects/${slug}`;
  return "/";
}

export function resumePublicUrl(collection: string, slug: string): string {
  const base = (process.env.RESUME_PUBLIC_URL || "http://127.0.0.1:3011").replace(/\/$/, "");
  return `${base}${resumePublicPath(collection, slug)}`;
}
