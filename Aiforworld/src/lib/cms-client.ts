import { logPortal } from "@/lib/portal-log";

export type CmsCatalogGroup = "hub" | "tech-ip";

export type CmsCatalogItem = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  image: string;
  group: CmsCatalogGroup;
  order: number;
  collection: "hub" | "techIP";
};

export type CmsDoc = {
  slug: string;
  collection: string;
  title: string;
  summary: string;
  subtitle: string;
  image: string;
  group?: string;
  order: number;
  body: string;
  status: string;
  updatedAt: string;
};

export type CmsWikiLink = {
  key: string;
  label: string;
  href: string;
  summary: string;
};

export type CmsHubSection = {
  key: "hub" | "tech-ip";
  title: string;
  collection: "hub" | "techIP";
  group: "hub" | "tech-ip";
  visible: boolean;
  order: number;
};

export type CmsSite = {
  name: string;
  slogan: string;
  description: string;
  keywords: string[];
  heroCtas: { label: string; href: string }[];
  wikiLinks: CmsWikiLink[];
  hubSections: CmsHubSection[];
};

export type CmsMapTechnique = {
  id: string;
  name: string;
  description: string;
  keyInnovation?: string;
  coverImage?: string;
  order: number;
  parentId: string | null;
};

export type CmsMapDomain = {
  id: string;
  name: string;
  order: number;
  backgroundImage?: string;
  techniques: CmsMapTechnique[];
};

const REVALIDATE = 60;

export function isCmsMockMode(): boolean {
  if (process.env.CMS_MOCK_MODE === "true") return true;
  if (process.env.CMS_MOCK_MODE === "false") return false;
  return !process.env.CMS_API_URL;
}

export function cmsApiUrl(): string {
  return (process.env.CMS_API_URL || "http://127.0.0.1:3020").replace(/\/$/, "");
}

export function resolveCmsMediaUrl(src: string): string {
  if (!src) return src;
  if (src.startsWith("/api/public/media/")) return `${cmsApiUrl()}${src}`;
  return src;
}

async function cmsFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const url = `${cmsApiUrl()}${path}`;
  const token = process.env.CMS_API_TOKEN || "";
  const headers: Record<string, string> = {
    accept: "application/json",
    ...(init?.headers as Record<string, string> | undefined),
  };
  if (token) headers.authorization = `Bearer ${token}`;
  const res = await fetch(url, {
    ...init,
    headers,
    next: { revalidate: REVALIDATE },
  });
  if (!res.ok) {
    throw new Error(`cms ${res.status} ${path}`);
  }
  return (await res.json()) as T;
}

export async function fetchCmsCatalog(group?: CmsCatalogGroup): Promise<CmsCatalogItem[]> {
  const qs = group ? `?group=${group}` : "";
  const data = await cmsFetch<{ items: CmsCatalogItem[] }>(`/api/public/aiforworld/catalog${qs}`);
  return data.items.map((item) => ({ ...item, image: resolveCmsMediaUrl(item.image) }));
}

export async function fetchCmsDocs(collection?: string): Promise<CmsDoc[]> {
  const qs = collection ? `?collection=${collection}` : "";
  const data = await cmsFetch<{ items: CmsDoc[] }>(`/api/public/aiforworld/docs${qs}`);
  return data.items.map((doc) => ({ ...doc, image: resolveCmsMediaUrl(doc.image) }));
}

export async function fetchCmsDoc(collection: string, slug: string): Promise<CmsDoc | null> {
  try {
    const data = await cmsFetch<{ doc: CmsDoc }>(
      `/api/public/aiforworld/docs/${collection}/${slug}`
    );
    return { ...data.doc, image: resolveCmsMediaUrl(data.doc.image) };
  } catch (err) {
    logPortal("warn", "cms_doc_miss", { collection, slug, err: String(err) });
    return null;
  }
}

export async function fetchCmsSite(): Promise<CmsSite> {
  const data = await cmsFetch<{ site: CmsSite }>("/api/public/aiforworld/site");
  return data.site;
}

export async function fetchCmsKnowledgeSpace(): Promise<import("@/lib/knowledge-space").KnowledgeSpace> {
  const data = await cmsFetch<{ space: import("@/lib/knowledge-space").KnowledgeSpace }>(
    "/api/public/knowledge-space"
  );
  return data.space;
}

export async function fetchCmsMap(): Promise<CmsMapDomain[]> {
  const data = await cmsFetch<{ domains: CmsMapDomain[] }>("/api/public/aiforworld/map");
  return data.domains.map((d) => ({
    ...d,
    backgroundImage: d.backgroundImage ? resolveCmsMediaUrl(d.backgroundImage) : d.backgroundImage,
    techniques: d.techniques.map((t) => ({
      ...t,
      coverImage: t.coverImage ? resolveCmsMediaUrl(t.coverImage) : t.coverImage,
    })),
  }));
}

export async function fetchCmsPreview(token: string): Promise<CmsDoc | null> {
  try {
    const data = await cmsFetch<{ doc: CmsDoc }>(
      `/api/public/aiforworld/preview?preview=${encodeURIComponent(token)}`
    );
    return { ...data.doc, image: resolveCmsMediaUrl(data.doc.image) };
  } catch (err) {
    logPortal("warn", "cms_preview_failed", { err: String(err) });
    return null;
  }
}
