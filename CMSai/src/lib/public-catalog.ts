import { asRecord } from "@/lib/utils";

export type CatalogGroup = "hub" | "tech-ip";

export type PublicCatalogItem = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  group: CatalogGroup;
  order: number;
  collection: "hub" | "techIP";
};

export type PublicDoc = {
  slug: string;
  collection: string;
  title: string;
  summary: string;
  subtitle: string;
  image: string;
  group?: string;
  order: number;
  tech_ips?: string[];
  series?: string;
  part?: number;
  published_at?: string;
  body: string;
  status: string;
  updatedAt: string;
};

export function catalogGroupFor(
  collection: string,
  group?: string
): CatalogGroup | null {
  if (collection === "hub") return "hub";
  if (collection === "techIP") return "tech-ip";
  if (group === "hub" || group === "tech-ip") return group;
  return null;
}

export function toPublicDoc(doc: {
  slug: string;
  collection: string;
  title: string;
  body: string;
  status: string;
  frontmatter: string;
  updatedAt: Date;
}): PublicDoc {
  const fm = asRecord(doc.frontmatter);
  const techIps = Array.isArray(fm.tech_ips)
    ? fm.tech_ips.map((item) => String(item).trim()).filter(Boolean)
    : [];
  return {
    slug: doc.slug,
    collection: doc.collection,
    title: doc.title,
    summary: String(fm.summary ?? ""),
    subtitle: String(fm.subtitle ?? ""),
    image: String(fm.image ?? ""),
    group: fm.group ? String(fm.group) : undefined,
    order: Number(fm.order ?? 0),
    tech_ips: techIps,
    series: fm.series ? String(fm.series) : undefined,
    part: fm.part != null && fm.part !== "" ? Number(fm.part) : undefined,
    published_at: fm.published_at ? String(fm.published_at).slice(0, 10) : undefined,
    body: doc.body,
    status: doc.status,
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toCatalogItem(doc: {
  slug: string;
  collection: string;
  title: string;
  frontmatter: string;
}): PublicCatalogItem | null {
  const group = catalogGroupFor(doc.collection, asRecord(doc.frontmatter).group as string | undefined);
  if (!group) return null;
  const fm = asRecord(doc.frontmatter);
  return {
    slug: doc.slug,
    title: doc.title,
    subtitle: String(fm.subtitle ?? ""),
    summary: String(fm.summary ?? ""),
    image: String(fm.image ?? ""),
    group,
    order: Number(fm.order ?? 0),
    collection: group === "hub" ? "hub" : "techIP",
  };
}

export function sortCatalog(items: PublicCatalogItem[]): PublicCatalogItem[] {
  return [...items].sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));
}
