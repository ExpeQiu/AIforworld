import fs from "fs";
import path from "path";
import matter from "gray-matter";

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

export async function readContent(
  collection: ContentCollection,
  slug: string
): Promise<ContentDoc | null> {
  const { fetchCmsDoc, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return readLocalContent(collection, slug);
  try {
    const doc = await fetchCmsDoc(collection, slug);
    if (!doc) return readLocalContent(collection, slug);
    return { slug: doc.slug, title: doc.title, summary: doc.summary, body: doc.body };
  } catch (err) {
    console.warn("[content] cms fallback", err);
    return readLocalContent(collection, slug);
  }
}

export async function listContent(collection: ContentCollection): Promise<ContentDoc[]> {
  const { fetchCmsDocs, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return listLocalContent(collection);
  try {
    const docs = await fetchCmsDocs(collection);
    return docs.map((d) => ({ slug: d.slug, title: d.title, summary: d.summary, body: d.body }));
  } catch (err) {
    console.warn("[content] cms list fallback", err);
    return listLocalContent(collection);
  }
}
