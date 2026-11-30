export const TYPE_TO_DIR: Record<string, string> = {
  concept: "concepts",
  product: "products",
  asset: "assets",
  compare: "compare",
  guide: "guides",
  thread: "threads",
  topic: "topics",
  glossary: "glossary",
  case: "cases",
  framework: "frameworks",
  person: "people",
  playbook: "playbooks",
};

export const PORTAL_COLLECTIONS = [
  "hub",
  "techIP",
  "media",
  "docs",
  "articleSeries",
  "articles",
] as const;
export type PortalCollection = (typeof PORTAL_COLLECTIONS)[number];

export const RESUME_COLLECTIONS = ["profile", "stages", "boards", "skills", "projects"] as const;
export type ResumeCollection = (typeof RESUME_COLLECTIONS)[number];

export const PRODUCT_COLLECTIONS = ["products"] as const;

const RESUME_DIRS = new Set<string>(RESUME_COLLECTIONS.filter((id) => id !== "profile"));

export function listCollections(siteId: string): string[] {
  if (siteId === "aiforworld") return [...PORTAL_COLLECTIONS];
  if (siteId === "resume") return [...RESUME_COLLECTIONS];
  if (siteId === "products") return [...PRODUCT_COLLECTIONS];
  if (siteId === "fanc-wiki") {
    return ["topics", "concepts", "frameworks", "people", "playbooks", "assets", "compare", "guides", "threads", "glossary"];
  }
  if (siteId === "os-wiki") {
    return ["topics", "concepts", "frameworks", "people", "playbooks", "cases", "compare", "guides", "threads", "glossary"];
  }
  return ["concepts", "products", "compare", "guides", "threads", "topics", "glossary"];
}

export function collectionFromType(type: string): string {
  return TYPE_TO_DIR[type] ?? type;
}

export function typeFromCollection(collection: string): string | undefined {
  const found = Object.entries(TYPE_TO_DIR).find(([, dir]) => dir === collection);
  return found?.[0];
}

export function exportRelPath(
  collection: string,
  slug: string,
  opts?: { series?: string; siteId?: string }
): string {
  if (opts?.siteId === "products") return `${slug}.md`;
  if (collection === "profile") return "profile.md";
  if (collection === "articleSeries") return `articles/series/${slug}.md`;
  if (collection === "articles") {
    const series = (opts?.series || "").trim();
    if (!series) throw new Error(`articles/${slug}: 缺少 series，无法导出路径`);
    if (series.includes("..") || series.includes("/") || series.includes("\\")) {
      throw new Error(`articles/${slug}: 非法 series=${series}`);
    }
    return `articles/${series}/${slug}.md`;
  }
  return `${collection}/${slug}.md`;
}

export function inferResumeCollection(filePath: string): string | undefined {
  const parts = filePath.replace(/\\/g, "/").split("/");
  const file = parts[parts.length - 1] || "";
  if (file === "profile.md") return "profile";
  const parent = parts[parts.length - 2];
  if (parent && RESUME_DIRS.has(parent)) return parent;
  return undefined;
}

export type ContentRelPath = {
  collection: string;
  slug: string;
  /** articles 正文所属系列 */
  series?: string;
};

export function parseContentRelPath(relPath: string, siteId?: string): ContentRelPath | null {
  const normalized = relPath.replace(/\\/g, "/").replace(/^\.?\//, "");
  const parts = normalized.split("/");
  if (parts.length === 1 && parts[0] === "profile.md") {
    return { collection: "profile", slug: "profile" };
  }
  const file = parts[parts.length - 1];
  if (!file?.endsWith(".md")) return null;
  const slug = file.replace(/\.md$/, "");
  if (!slug) return null;
  if (siteId === "products" && parts.length === 1) {
    return { collection: "products", slug };
  }

  // articles/series/{slug}.md
  if (parts.length === 3 && parts[0] === "articles" && parts[1] === "series") {
    return { collection: "articleSeries", slug };
  }
  // articles/{series}/{slug}.md
  if (parts.length === 3 && parts[0] === "articles" && parts[1] !== "series") {
    return { collection: "articles", slug, series: parts[1] };
  }

  if (parts.length < 2) return null;
  const collection = parts[0];
  if (!collection) return null;
  return { collection, slug };
}
