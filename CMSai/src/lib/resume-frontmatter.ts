import yaml from "js-yaml";

/** 各集合由表单控件维护的字段；其余进 YAML 附属区 */
const STRUCTURED_KEYS: Record<string, string[]> = {
  profile: ["headline", "focus", "name"],
  stages: ["period_start", "period_end", "org", "role", "order"],
  boards: ["summary", "short", "order"],
  skills: ["summary", "order"],
  products: [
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
  ],
  projects: [
    "stage",
    "period",
    "highlight",
    "summary",
    "domain",
    "boards",
    "skills",
    "products",
    "role",
    "outcome",
    "updated_at",
    "featured_order",
  ],
};

const ALWAYS_STRIP = ["title", "slug", "collection"];

export function resumeStructuredKeys(collection: string): string[] {
  return STRUCTURED_KEYS[collection] || [];
}

/** 从 frontmatter 抽出 YAML 附属区（复杂数组等） */
export function resumeExtraYaml(fm: Record<string, unknown>, collection: string): string {
  const structured = new Set([...ALWAYS_STRIP, ...resumeStructuredKeys(collection)]);
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fm)) {
    if (structured.has(k)) continue;
    rest[k] = v;
  }
  if (Object.keys(rest).length === 0) return "";
  return yaml.dump(rest, { lineWidth: 100, noRefs: true }).trimEnd();
}

export type ResumeFrontmatterInput = {
  title: string;
  slug: string;
  collection: string;
  headline?: string;
  focus?: string;
  period_start?: string;
  period_end?: string;
  org?: string;
  role?: string;
  order?: number;
  summary?: string;
  short?: string;
  line?: string;
  vendor?: string;
  stance?: string;
  period?: string | number;
  audience?: string;
  modules?: string[];
  boundary?: string;
  contribution?: string;
  related?: string[];
  skills?: string[];
  stage?: string;
  highlight?: boolean;
  domain?: string;
  boards?: string[];
  products?: string[];
  outcome?: string;
  updated_at?: string;
  featured_order?: number;
  /** YAML 附属区解析结果 */
  extra?: Record<string, unknown>;
};

/** 组装履历 frontmatter：控件字段覆盖 YAML，避免漏写冲掉挂接 */
export function buildResumeFrontmatter(input: ResumeFrontmatterInput): Record<string, unknown> {
  const collection = input.collection;
  const slug = collection === "profile" ? "profile" : input.slug;
  const extra = { ...(input.extra || {}) };
  for (const key of [...ALWAYS_STRIP, ...resumeStructuredKeys(collection)]) {
    delete extra[key];
  }

  const data: Record<string, unknown> = {
    ...extra,
    title: input.title,
    slug,
    collection,
  };

  if (collection === "profile") {
    data.name = input.title;
    data.headline = input.headline ?? "";
    data.focus = input.focus ?? "";
    return data;
  }

  if (collection === "stages") {
    data.period_start = input.period_start ?? "";
    data.period_end = input.period_end ?? "";
    data.org = input.org ?? "";
    data.role = input.role ?? "";
    data.order = Number.isFinite(input.order) ? Number(input.order) : 0;
    return data;
  }

  if (collection === "boards") {
    data.summary = input.summary ?? "";
    data.short = input.short ?? "";
    data.order = Number.isFinite(input.order) ? Number(input.order) : 0;
    return data;
  }

  if (collection === "skills") {
    data.summary = input.summary ?? "";
    data.order = Number.isFinite(input.order) ? Number(input.order) : 0;
    return data;
  }

  if (collection === "products") {
    data.line = input.line || "self";
    data.vendor = input.vendor ?? "";
    data.order = Number.isFinite(input.order) ? Number(input.order) : 0;
    data.stance = input.stance || "owned";
    data.period = input.period ?? "";
    data.role = input.role ?? "";
    data.audience = input.audience ?? "";
    data.summary = input.summary ?? "";
    data.modules = Array.isArray(input.modules) ? input.modules.filter(Boolean) : [];
    data.boundary = input.boundary ?? "";
    data.contribution = input.contribution ?? "";
    data.related = Array.isArray(input.related) ? input.related.filter(Boolean) : [];
    data.skills = Array.isArray(input.skills) ? input.skills.filter(Boolean) : [];
    return data;
  }

  if (collection === "projects") {
    data.stage = input.stage ?? "";
    data.period = input.period ?? "";
    data.highlight = Boolean(input.highlight);
    data.summary = input.summary ?? "";
    data.domain = input.domain ?? "";
    data.boards = Array.isArray(input.boards) ? input.boards.filter(Boolean) : [];
    data.skills = Array.isArray(input.skills) ? input.skills.filter(Boolean) : [];
    data.products = Array.isArray(input.products) ? input.products.filter(Boolean) : [];
    if (input.role) data.role = input.role;
    if (input.outcome) data.outcome = input.outcome;
    if (input.updated_at) data.updated_at = input.updated_at;
    if (input.featured_order !== undefined && Number.isFinite(input.featured_order)) {
      data.featured_order = Number(input.featured_order);
    }
    return data;
  }

  return data;
}
