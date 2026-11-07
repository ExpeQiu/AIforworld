import { z } from "zod";
import type { SiteId } from "@/lib/sites-config";
import { PORTAL_COLLECTIONS, RESUME_COLLECTIONS } from "@/lib/content-path";
import { normalizeFrontmatter } from "@/lib/utils";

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
  domain: z.enum([
    "growth",
    "inflation",
    "policy",
    "credit",
    "allocation",
    "industry",
    "company",
  ]),
  schema_type: z.enum(["Article", "FAQPage", "HowTo"]).default("Article"),
  asset_kind: z.enum(["asset_class", "index", "strategy", "stock", "etf", "fund"]).optional(),
  asset_tags: stringList,
  region: z.enum(["cn", "us", "global"]).optional(),
  benchmark: z.string().optional(),
});

const slugField = z.string().min(1).regex(/^[a-z0-9-]+$/);
const textField = z.string().min(1);
const requiredStrings = z.array(z.string().min(1));
const safeHref = z.string().min(1).refine((value) => {
  const href = value.trim();
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    const url = new URL(href);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}, "仅允许 http、https 或站内路径");

const resumeWikiLink = z
  .object({
    label: textField,
    site: textField,
    type: textField,
    slug: textField,
  })
  .passthrough();

const resumeEvidence = z
  .object({
    title: textField,
    href: safeHref,
  })
  .passthrough();

const resumeDomain = z
  .object({
    key: textField,
    name: textField,
    tags: z.array(z.string()).optional(),
  })
  .passthrough();

const periodField = z.union([textField, z.number().finite()]);

const resumeProfileSchema = z
  .object({
    collection: z.literal("profile"),
    slug: slugField,
    title: textField,
    name: textField,
    headline: textField,
    focus: textField,
  })
  .passthrough();

const resumeStageSchema = z
  .object({
    collection: z.literal("stages"),
    slug: slugField,
    title: textField,
    period_start: textField,
    period_end: z.string(),
    org: textField,
    role: textField,
    order: z.number().finite(),
  })
  .passthrough();

const resumeBoardSchema = z
  .object({
    collection: z.literal("boards"),
    slug: slugField,
    title: textField,
    summary: textField,
    short: textField,
    order: z.number().finite(),
    domains: z.array(resumeDomain).min(1),
  })
  .passthrough();

const resumeSkillSchema = z
  .object({
    collection: z.literal("skills"),
    slug: slugField,
    title: textField,
    summary: textField,
    order: z.number().finite(),
  })
  .passthrough();

const resumeProductSchema = z
  .object({
    collection: z.literal("products"),
    slug: slugField,
    title: textField,
    line: z.enum(["sap", "scrm", "self"]),
    vendor: textField,
    order: z.number().finite(),
    stance: z.enum(["contributed", "owned"]),
    period: periodField,
    role: textField,
    audience: textField,
    summary: textField,
    modules: requiredStrings.min(1),
    boundary: textField,
    contribution: textField,
    related: requiredStrings,
    skills: requiredStrings.min(1),
    wiki: z.array(resumeWikiLink).optional(),
  })
  .passthrough();

const resumeProjectSchema = z
  .object({
    collection: z.literal("projects"),
    slug: slugField,
    title: textField,
    stage: textField,
    period: periodField,
    highlight: z.boolean(),
    summary: textField,
    domain: textField,
    boards: requiredStrings.min(1),
    skills: requiredStrings.min(1),
    products: requiredStrings,
    role: z.string().optional(),
    deliverables: z.array(z.string().min(1)).optional(),
    outcome: z.string().optional(),
    updated_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    featured_order: z.number().finite().optional(),
    evidence: z.array(resumeEvidence).optional(),
    wiki: z.array(resumeWikiLink).optional(),
  })
  .passthrough();

export const resumeSchema = z
  .discriminatedUnion("collection", [
    resumeProfileSchema,
    resumeStageSchema,
    resumeBoardSchema,
    resumeSkillSchema,
    resumeProductSchema,
    resumeProjectSchema,
  ])
  .superRefine((data, ctx) => {
    if (data.collection !== "projects") return;
    const featured = data.highlight === true && typeof data.featured_order === "number";
    if (!featured) return;
    if (!data.role?.trim()) {
      ctx.addIssue({ code: "custom", path: ["role"], message: "代表案例需要 role" });
    }
    if (!data.deliverables?.length) {
      ctx.addIssue({ code: "custom", path: ["deliverables"], message: "代表案例需要交付物" });
    }
    if (!data.outcome?.trim()) {
      ctx.addIssue({ code: "custom", path: ["outcome"], message: "代表案例需要 outcome" });
    }
    if (!data.updated_at) {
      ctx.addIssue({ code: "custom", path: ["updated_at"], message: "代表案例需要 YYYY-MM-DD" });
    }
    if (!data.evidence?.length) {
      ctx.addIssue({ code: "custom", path: ["evidence"], message: "代表案例至少一条证据" });
    }
  });

export const aiforworldSchema = z
  .object({
    title: z.string().min(1),
    slug: z.string().min(1).regex(/^[a-z0-9-]+$/),
    collection: z.enum(PORTAL_COLLECTIONS),
    summary: z.string().optional().default(""),
    subtitle: z.string().optional(),
    image: z.string().optional(),
    group: z.enum(["hub", "tech-ip"]).optional(),
    order: z.coerce.number().int().optional().default(0),
    tech_ips: z.array(z.string().min(1)).optional().default([]),
    series: z.string().regex(/^[a-z0-9-]+$/).optional(),
    part: z.coerce.number().int().optional(),
    published_at: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "published_at 需为 YYYY-MM-DD")
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.collection === "articles" && !data.series) {
      ctx.addIssue({ code: "custom", path: ["series"], message: "articles 需要 series" });
    }
    if (data.collection === "articleSeries" && data.series) {
      ctx.addIssue({ code: "custom", path: ["series"], message: "articleSeries 不应设置 series" });
    }
  });

export const SITE_SCHEMAS = {
  aiforworld: aiforworldSchema,
  "ai-wiki": aiWikiSchema,
  "autocar-wiki": autocarWikiSchema,
  "fanc-wiki": fancWikiSchema,
  resume: resumeSchema,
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
  const result = schema.safeParse(normalizeFrontmatter(data));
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
  const resume = siteId === "resume";
  return {
    siteId,
    required: portal || resume
      ? ["title", "slug", "collection"]
      : ["title", "slug", "type", "domain", "core_takeaway", "last_updated"],
    optional: resume
      ? ["按集合校验：profile / stages / boards / skills / products / projects"]
      : portal
      ? ["summary", "subtitle", "image", "group", "order", "tech_ips", "series", "part", "published_at"]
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
    case "resume":
      return {
        types: [] as string[],
        domains: [] as string[],
        collections: [...RESUME_COLLECTIONS],
        schemaTypes: [] as string[],
      };
  }
}
