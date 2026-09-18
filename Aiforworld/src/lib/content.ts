import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { isCmsMockMode, isCmsRequestError } from "@/lib/cms-client";
import { logPortal } from "@/lib/portal-log";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type ContentDoc = {
  slug: string;
  title: string;
  summary: string;
  body: string;
};

export type ContentCollection = "hub" | "techIP" | "media" | "docs";

function readLocalContent(collection: ContentCollection, slug: string): ContentDoc | null {
  const filePath = path.join(CONTENT_ROOT, collection, `${slug}.md`);
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    return {
      slug,
      title: String(data.title ?? slug),
      summary: String(data.summary ?? ""),
      body: content.trim(),
    };
  } catch (err) {
    console.error(`[content] read failed collection=${collection} slug=${slug}`, err);
    return null;
  }
}

function listLocalContent(collection: ContentCollection): ContentDoc[] {
  const dir = path.join(CONTENT_ROOT, collection);
  try {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => {
        const slug = f.replace(/\.md$/, "");
        return readLocalContent(collection, slug);
      })
      .filter((d): d is ContentDoc => Boolean(d));
  } catch (err) {
    console.error(`[content] list failed collection=${collection}`, err);
    return [];
  }
}

export function allowLocalContentFallback(): boolean {
  if (isCmsMockMode()) return true;
  if ((process.env.NODE_ENV || "").toLowerCase() === "production") return false;
  return process.env.CMS_CONTENT_FALLBACK === "local";
}

export async function readContent(
  collection: ContentCollection,
  slug: string
): Promise<ContentDoc | null> {
  const { fetchCmsDoc } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return readLocalContent(collection, slug);
  try {
    const doc = await fetchCmsDoc(collection, slug);
    return { slug: doc.slug, title: doc.title, summary: doc.summary, body: doc.body };
  } catch (err) {
    if (isCmsRequestError(err) && err.kind === "not_found") {
      logPortal("info", "content_not_found", { collection, slug, fallback: false });
      return null;
    }
    logPortal("error", "content_cms_failed", {
      collection,
      slug,
      err: String(err),
      kind: isCmsRequestError(err) ? err.kind : "unknown",
    });
    if (allowLocalContentFallback()) {
      logPortal("warn", "content_dev_fallback", { collection, slug });
      return readLocalContent(collection, slug);
    }
    throw err;
  }
}

export async function listContent(collection: ContentCollection): Promise<ContentDoc[]> {
  const { fetchCmsDocs } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return listLocalContent(collection);
  try {
    const docs = await fetchCmsDocs(collection);
    return docs.map((d) => ({ slug: d.slug, title: d.title, summary: d.summary, body: d.body }));
  } catch (err) {
    logPortal("error", "content_list_cms_failed", {
      collection,
      err: String(err),
      kind: isCmsRequestError(err) ? err.kind : "unknown",
    });
    if (allowLocalContentFallback()) return listLocalContent(collection);
    throw err;
  }
}
