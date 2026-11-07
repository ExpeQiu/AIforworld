/** 组装门户文档 frontmatter，避免表单漏写冲掉系列字段 */
export function buildPortalFrontmatter(input: {
  title: string;
  slug: string;
  collection: string;
  summary?: string;
  subtitle?: string;
  image?: string;
  group?: string;
  order?: number;
  tech_ips?: string[];
  series?: string;
  part?: number;
  published_at?: string;
}): Record<string, unknown> {
  const collection = input.collection;
  const data: Record<string, unknown> = {
    title: input.title,
    slug: input.slug,
    collection,
    summary: input.summary ?? "",
    order: Number.isFinite(input.order) ? Number(input.order) : 0,
  };
  if (input.subtitle) data.subtitle = input.subtitle;
  if (input.image) data.image = input.image;

  if (collection === "hub" || collection === "techIP") {
    data.group = input.group || (collection === "techIP" ? "tech-ip" : "hub");
  }

  if (collection === "articleSeries" || collection === "articles") {
    data.tech_ips = Array.isArray(input.tech_ips) ? input.tech_ips.filter(Boolean) : [];
  }

  if (collection === "articles") {
    data.series = (input.series || "").trim();
    if (input.part !== undefined && Number.isFinite(input.part)) {
      data.part = Number(input.part);
    }
    if (input.published_at) data.published_at = input.published_at;
  }

  return data;
}
