export const TYPE_TO_DIR: Record<string, string> = {
  concept: "concepts",
  product: "products",
  asset: "assets",
  compare: "compare",
  guide: "guides",
  thread: "threads",
  topic: "topics",
  glossary: "glossary",
};

export const PORTAL_COLLECTIONS = ["hub", "techIP", "media", "docs"] as const;
export type PortalCollection = (typeof PORTAL_COLLECTIONS)[number];

export const RESUME_COLLECTIONS = ["profile", "stages", "boards", "skills", "products", "projects"] as const;
export type ResumeCollection = (typeof RESUME_COLLECTIONS)[number];

const RESUME_DIRS = new Set<string>(RESUME_COLLECTIONS.filter((id) => id !== "profile"));

export function listCollections(siteId: string): string[] {
  if (siteId === "aiforworld") return [...PORTAL_COLLECTIONS];
  if (siteId === "resume") return [...RESUME_COLLECTIONS];
  if (siteId === "fanc-wiki") {
    return ["topics", "concepts", "assets", "compare", "guides", "threads", "glossary"];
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

export function exportRelPath(collection: string, slug: string): string {
  if (collection === "profile") return "profile.md";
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

export function parseContentRelPath(relPath: string): { collection: string; slug: string } | null {
  const normalized = relPath.replace(/\\/g, "/").replace(/^\.?\//, "");
  const parts = normalized.split("/");
  if (parts.length === 1 && parts[0] === "profile.md") {
    return { collection: "profile", slug: "profile" };
  }
  if (parts.length < 2) return null;
  const file = parts[parts.length - 1];
  if (!file.endsWith(".md")) return null;
  const slug = file.replace(/\.md$/, "");
  const collection = parts[0];
  if (!collection || !slug) return null;
  return { collection, slug };
}
