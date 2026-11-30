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
  // 2026-11-17: 扩展 domain 枚举 — 纳入 Autocar-Wiki ETL v1.9 的行业库 domain
  // 原 5 域 (adas/battery/edrive/cockpit/safety) 是 GEOweb 技术五域
  // ETL 产物用的是内容域 (brand_map/tech_trend/marketing_plan/product_intel)
  // 两者语义不同, 不能互相映射 (会丢信息), 故并列扩展
  domain: z.enum([
    // GEOweb 技术五域 (原)
    "adas", "battery", "edrive", "cockpit", "safety",
    // Autocar-Wiki ETL 内容域 (2026-11-17 新增)
    "brand_map",      // 品牌/车型条目
    "tech_trend",     // 技术趋势/日报条目
    "marketing_plan", // 营销日历/机会窗口
    "product_intel",  // 产品情报/新车上市
  ]),
  schema_type: z.enum(["TechArticle", "FAQPage", "HowTo"]).default("TechArticle"),
  applicable_series: stringList,
  // 2026-11-17: product_kind 扩展 — ETL 用 focus_model 标记重点监测车型
  product_kind: z.enum(["brand", "model", "tech", "focus_model"]).optional(),
  tech_tags: stringList,
  brand_slug: z.string().optional(),
  sales_rank_snapshot: z.string().optional(),
  // 2026-11-17: ETL 新增字段 — 保留行业库元信息
  monitoring_scope: z.string().optional(),
  vehicle_type: z.string().optional(),
  price: z.string().optional(),
  powertrain: z.string().optional(),
  publish_type: z.string().optional(),
  publish_date: z.string().optional(),
  expected_date: z.string().optional(),
  added_date: z.string().optional(),
  analyst: z.string().optional(),
  analysis_status: z.string().optional(),
  source_url: z.string().optional(),
  data_quality: z.string().optional(),
  report_kind: z.string().optional(),
  report_date: z.string().optional(),
  report_section: z.string().optional(),
});

export const fancWikiSchema = z.object({
  ...wikiBase,
  type: z.enum([
    "topic",
    "concept",
    "framework",
    "person",
    "playbook",
    "asset",
    "compare",
    "guide",
    "thread",
    "glossary",
  ]),
  domain: z.enum([
    // OS 四域：2026-11-14 Fanc 站内容源切到 OS-Wiki
    "organization",
    "strategy",
    "talent",
    "company",
    // 财经旧域保留，历史稿可回滚重发
    "growth",
    "inflation",
    "policy",
    "credit",
    "allocation",
    "industry",
  ]),
  schema_type: z.enum(["Article", "FAQPage", "HowTo"]).default("Article"),
  asset_kind: z.enum(["asset_class", "index", "strategy", "stock", "etf", "fund"]).optional(),
  asset_tags: stringList,
  region: z.enum(["cn", "us", "global"]).optional(),
  benchmark: z.string().optional(),
});

/**
 * OS-Wiki schema：组织 / 战略 / 人才 / 企业 四域。
 * 与 fanc-wiki 的差异 —— 不含财经旧域；type 增加 cases（企业案例）。
 */
export const osWikiSchema = z.object({
  ...wikiBase,
  type: z.enum([
    "topic",
    "concept",
    "framework",
    "person",
    "playbook",
    "case",
    "compare",
    "guide",
    "thread",
    "glossary",
  ]),
  domain: z.enum(["organization", "strategy", "talent", "company"]),
  schema_type: z.enum(["Article", "FAQPage", "HowTo"]).default("Article"),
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

const demoLinkSchema = z
  .object({
    label: textField,
    href: z.string().min(1).optional(),
    resumePath: z.string().min(1).optional(),
  })
  .passthrough()
  .superRefine((link, ctx) => {
    if (!link.href && !link.resumePath) {
      ctx.addIssue({ code: "custom", message: "链接需要 href 或 resumePath" });
    }
  });

const guideSchema = z
  .object({
    label: textField,
    title: textField,
    items: z.array(z.object({ title: textField, text: textField }).passthrough()).min(1),
    questions: z.array(z.object({ q: textField, a: textField }).passthrough()).min(1),
  })
  .passthrough();

const writingDemoSchema = z
  .object({
    kind: z.literal("writing"),
    manuscriptTitle: textField,
    manuscriptNote: textField,
    chapters: z
      .array(
        z.object({ name: textField, title: textField, text: textField, detail: textField }).passthrough()
      )
      .min(1),
  })
  .passthrough();

const knowledgeDemoSchema = z
  .object({
    kind: z.literal("knowledge"),
    topics: z
      .array(
        z
          .object({
            name: textField,
            label: textField,
            title: textField,
            text: textField,
            links: z.array(demoLinkSchema).optional(),
            useReferences: z.boolean().optional(),
          })
          .passthrough()
      )
      .min(1),
  })
  .passthrough();

const skillsDemoSchema = z
  .object({
    kind: z.literal("skills"),
    tasks: z
      .array(
        z
          .object({
            name: textField,
            code: textField,
            title: textField,
            steps: z.array(z.object({ title: textField, text: textField }).passthrough()).min(1),
          })
          .passthrough()
      )
      .min(1),
  })
  .passthrough();

const cockpitDemoSchema = z
  .object({
    kind: z.literal("cockpit"),
    questions: z.array(z.object({ prompt: textField, answer: textField }).passthrough()).min(1),
  })
  .passthrough();

const showcasePageSchema = z
  .object({
    featured: z.number().finite(),
    mark: textField,
    category: textField,
    headline: textField,
    description: textField,
    action: textField,
    theme: z.enum(["writing", "knowledge", "skills", "cockpit"]),
    note: textField,
    principle: textField,
    explanation: textField,
    badge: textField,
    exploreNav: textField,
    guide: guideSchema,
    demo: z.discriminatedUnion("kind", [
      writingDemoSchema,
      knowledgeDemoSchema,
      skillsDemoSchema,
      cockpitDemoSchema,
    ]),
  })
  .passthrough();

const practiceStepSchema = z
  .object({
    title: textField,
    owner: textField,
    input: textField,
    action: textField,
    output: textField,
    check: textField,
  })
  .passthrough();

const practicePageSchema = z
  .object({
    mark: textField,
    theme: z.enum(["crm", "erp", "scrm"]),
    category: textField,
    headline: textField,
    description: textField,
    journey: textField,
    context: textField,
    steps: z.array(practiceStepSchema).min(1),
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
    page: z.unknown(),
  })
  .passthrough()
  .superRefine((data, ctx) => {
    const pageSchema = data.line === "self" ? showcasePageSchema : practicePageSchema;
    const parsed = pageSchema.safeParse(data.page);
    if (parsed.success) return;
    if (data.page == null) {
      ctx.addIssue({
        code: "custom",
        path: ["page"],
        message: data.line === "self" ? "自研产品需要落地页 page" : "企业实践需要落地页 page",
      });
      return;
    }
    for (const issue of parsed.error.issues) {
      ctx.addIssue({
        code: "custom",
        path: ["page", ...issue.path],
        message: issue.message,
      });
    }
  });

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

export const productsSchema = resumeProductSchema;

export const SITE_SCHEMAS = {
  aiforworld: aiforworldSchema,
  "ai-wiki": aiWikiSchema,
  "autocar-wiki": autocarWikiSchema,
  "fanc-wiki": fancWikiSchema,
  "os-wiki": osWikiSchema,
  resume: resumeSchema,
  products: productsSchema,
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
  const product = siteId === "products";
  return {
    siteId,
    required: portal
      ? ["title", "slug", "collection"]
      : resume
        ? ["title", "slug", "collection"]
        : product
          ? [
              "title",
              "slug",
              "collection",
              "line",
              "vendor",
              "order",
              "stance",
              "period",
              "role",
              "audience",
              "summary",
              "modules",
              "boundary",
              "contribution",
              "related",
              "skills",
              "page",
            ]
          : ["title", "slug", "type", "domain", "core_takeaway", "last_updated"],
    optional: product
      ? [
          "wiki",
          "page（line=self）：featured, mark, category, headline, description, action, theme, note, principle, explanation, badge, exploreNav, guide, demo",
          "page（line=sap|scrm）：mark, theme, category, headline, description, journey, context, steps",
        ]
      : resume
      ? ["按集合校验：profile / stages / boards / skills / projects"]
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
        types: [
          "topic",
          "concept",
          "framework",
          "person",
          "playbook",
          "asset",
          "compare",
          "guide",
          "thread",
          "glossary",
        ],
        domains: [
          "organization",
          "strategy",
          "talent",
          "company",
          "growth",
          "inflation",
          "policy",
          "credit",
          "allocation",
          "industry",
        ],
        collections: [] as string[],
        schemaTypes: ["Article", "FAQPage", "HowTo"],
      };
    case "os-wiki":
      return {
        types: [
          "topic",
          "concept",
          "framework",
          "person",
          "playbook",
          "case",
          "compare",
          "guide",
          "thread",
          "glossary",
        ],
        domains: ["organization", "strategy", "talent", "company"],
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
    case "products":
      return {
        types: [] as string[],
        domains: [] as string[],
        collections: ["products"],
        schemaTypes: [] as string[],
        lines: ["self", "sap", "scrm"],
        stances: ["owned", "contributed"],
        themes: ["writing", "knowledge", "skills", "cockpit", "crm", "erp", "scrm"],
      };
  }
}
