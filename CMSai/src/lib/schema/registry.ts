import { z } from "zod";
import type { SiteId } from "@/lib/sites-config";
import { PORTAL_COLLECTIONS } from "@/lib/content-path";

const stringList = z.array(z.string()).optional();

const wikiBase = {
  title: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  core_takeaway: z.string().min(1),
  last_updated: z.string().min(1),
  geo_publish: z.boolean().default(true),
  related: stringList,
  tags: stringList,
  confidence: z.string().optional(),
  sources: stringList,
  vault_source: z.string().optional(),
};

export const aiWikiSchema = z.object({
  ...wikiBase,
  type: z.enum(["concept", "product", "compare", "guide", "thread", "topic", "glossary"]),
  domain: z.enum(["fundamentals", "products", "enterprise"]),
  schema_type: z.enum(["TechArticle", "FAQPage", "HowTo"]).default("TechArticle"),
  applicable_series: stringList,
});

export const autocarWikiSchema = z.object({
  ...wikiBase,
  type: z.enum(["concept", "product", "compare", "guide", "thread", "topic", "glossary"]),
  domain: z.enum(["adas", "battery", "edrive", "cockpit", "safety"]),
  schema_type: z.enum(["TechArticle", "FAQPage", "HowTo"]).default("TechArticle"),
  applicable_series: stringList,
  product_kind: z.enum(["brand", "model", "tech"]).optional(),
  tech_tags: stringList,
  brand_slug: z.string().optional(),
  sales_rank_snapshot: z.string().optional(),
});

export const fancWikiSchema = z.object({
  ...wikiBase,
  type: z.enum(["topic", "concept", "asset", "compare", "guide", "thread", "glossary"]),
  domain: z.enum(["growth", "inflation", "policy", "credit", "allocation"]),
  schema_type: z.enum(["Article", "FAQPage", "HowTo"]).default("Article"),
  asset_kind: z.enum(["asset_class", "index", "strategy"]).optional(),
  asset_tags: stringList,
  region: z.enum(["cn", "us", "global"]).optional(),
  benchmark: z.string().optional(),
});

export const aiforworldSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
  collection: z.enum(PORTAL_COLLECTIONS),
  summary: z.string().optional().default(""),
  subtitle: z.string().optional(),
  image: z.string().optional(),
  group: z.enum(["hub", "tech-ip"]).optional(),
  order: z.coerce.number().int().optional().default(0),
});

export const SITE_SCHEMAS = {
  aiforworld: aiforworldSchema,
  "ai-wiki": aiWikiSchema,
  "autocar-wiki": autocarWikiSchema,
  "fanc-wiki": fancWikiSchema,
} as const;

export type SiteSchemaId = keyof typeof SITE_SCHEMAS;

export function getSiteSchema(siteId: string) {
  return SITE_SCHEMAS[siteId as SiteSchemaId];
}

export function parseFrontmatter(siteId: string, data: unknown) {
  const schema = getSiteSchema(siteId);
  if (!schema) {
    return { success: false as const, error: `未知站点 ${siteId}` };
  }
  const result = schema.safeParse(data);
  if (!result.success) {
    return {
      success: false as const,
      error: result.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("；"),
    };
  }
  return { success: true as const, data: result.data };
}

export function missingRelated(
  related: string[] | undefined,
  existingSlugs: Set<string>
): string[] {
  if (!related?.length) return [];
  return related.filter((slug) => !existingSlugs.has(slug));
}

export function describeSiteSchema(siteId: string) {
  const schema = getSiteSchema(siteId);
  if (!schema) return null;
  const options = siteFieldOptions(siteId as SiteId);
  const portal = siteId === "aiforworld";
  return {
    siteId,
    required: portal
      ? ["title", "slug", "collection"]
      : ["title", "slug", "type", "domain", "core_takeaway", "last_updated"],
    optional: portal
      ? ["summary", "subtitle", "image", "group", "order"]
      : [
          "related",
          "tags",
          "confidence",
          "sources",
          "schema_type",
          "applicable_series",
          "geo_publish",
          "vault_source",
          ...(siteId === "autocar-wiki"
            ? ["product_kind", "tech_tags", "brand_slug", "sales_rank_snapshot"]
            : []),
          ...(siteId === "fanc-wiki" ? ["asset_kind", "asset_tags", "region", "benchmark"] : []),
        ],
    ...options,
  };
}

export function siteFieldOptions(siteId: SiteId) {
  switch (siteId) {
    case "aiforworld":
      return {
        types: [] as string[],
        domains: [] as string[],
        collections: [...PORTAL_COLLECTIONS],
        schemaTypes: [] as string[],
      };
    case "ai-wiki":
      return {
        types: ["concept", "product", "compare", "guide", "thread", "topic", "glossary"],
        domains: ["fundamentals", "products", "enterprise"],
        collections: [] as string[],
        schemaTypes: ["TechArticle", "FAQPage", "HowTo"],
      };
    case "autocar-wiki":
      return {
        types: ["concept", "product", "compare", "guide", "thread", "topic", "glossary"],
        domains: ["adas", "battery", "edrive", "cockpit", "safety"],
        collections: [] as string[],
        schemaTypes: ["TechArticle", "FAQPage", "HowTo"],
      };
    case "fanc-wiki":
      return {
        types: ["topic", "concept", "asset", "compare", "guide", "thread", "glossary"],
        domains: ["growth", "inflation", "policy", "credit", "allocation"],
        collections: [] as string[],
        schemaTypes: ["Article", "FAQPage", "HowTo"],
      };
  }
}
