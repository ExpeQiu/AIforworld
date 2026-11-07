import fs from "fs";
import path from "path";
import matter from "gray-matter";
import type { CmsDoc } from "@/lib/cms-client";
import { allowLocalContentFallback } from "@/lib/content";
import { isCmsMockMode, isCmsRequestError, resolveCmsMediaUrl } from "@/lib/cms-client";
import { logPortal } from "@/lib/portal-log";

const ARTICLES_ROOT = path.join(process.cwd(), "content", "articles");

export type ArticleSeries = {
  slug: string;
  title: string;
  summary: string;
  techIps: string[];
  order: number;
  body: string;
};

export type ArticlePost = {
  slug: string;
  series: string;
  title: string;
  summary: string;
  /** 公众号体副标题；无则页头回退 summary */
  subtitle: string;
  /** 封面图 URL（可经 resolveCmsMediaUrl） */
  image: string;
  part: number;
  techIps: string[];
  /** YYYY-MM-DD */
  publishedAt: string | null;
  readingMinutes: number;
  body: string;
};

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => String(item).trim()).filter(Boolean);
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function formatDateOnly(value: Date): string {
  // YAML 日期按 UTC 日历日取值，避免时区把 09-04 变成 09-03
  return `${value.getUTCFullYear()}-${pad2(value.getUTCMonth() + 1)}-${pad2(value.getUTCDate())}`;
}

function parsePublishedAt(value: unknown): string | null {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return formatDateOnly(value);
  }
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  // gray-matter 可能把 YAML 日期解析成 Date，String 后不是 YYYY-MM-DD
  const iso = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (iso) return iso[1];
  const parsed = new Date(raw);
  if (!Number.isNaN(parsed.getTime())) return formatDateOnly(parsed);
  return null;
}

function estimateReadingMinutes(body: string): number {
  const chars = body.replace(/\s+/g, "").length;
  return Math.max(1, Math.ceil(chars / 400));
}

function readSeriesFile(slug: string): ArticleSeries | null {
  const filePath = path.join(ARTICLES_ROOT, "series", `${slug}.md`);
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    return {
      slug,
      title: String(data.title ?? slug),
      summary: String(data.summary ?? ""),
      techIps: asStringArray(data.tech_ips),
      order: Number(data.order ?? 0),
      body: content.trim(),
    };
  } catch (err) {
    console.error(`[articles] series read failed slug=${slug}`, err);
    return null;
  }
}

function readPostFile(series: string, slug: string): ArticlePost | null {
  const filePath = path.join(ARTICLES_ROOT, series, `${slug}.md`);
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = fs.readFileSync(filePath, "utf8");
    const { data, content } = matter(raw);
    const body = content.trim();
    const publishedAt =
      parsePublishedAt(data.published_at) ||
      (() => {
        try {
          return new Date(fs.statSync(filePath).mtime).toISOString().slice(0, 10);
        } catch {
          return null;
        }
      })();
    return {
      slug,
      series: String(data.series ?? series),
      title: String(data.title ?? slug),
      summary: String(data.summary ?? ""),
      subtitle: String(data.subtitle ?? ""),
      image: resolveCmsMediaUrl(String(data.image ?? "")),
      part: Number(data.part ?? 0),
      techIps: asStringArray(data.tech_ips),
      publishedAt,
      readingMinutes: estimateReadingMinutes(body),
      body,
    };
  } catch (err) {
    console.error(`[articles] post read failed series=${series} slug=${slug}`, err);
    return null;
  }
}

function listSeriesLocal(): ArticleSeries[] {
  const dir = path.join(ARTICLES_ROOT, "series");
  try {
    if (!fs.existsSync(dir)) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => readSeriesFile(f.replace(/\.md$/, "")))
      .filter((s): s is ArticleSeries => Boolean(s))
      .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "zh"));
  } catch (err) {
    console.error("[articles] list series failed", err);
    return [];
  }
}

function listPostsLocal(series: string): ArticlePost[] {
  const dir = path.join(ARTICLES_ROOT, series);
  try {
    if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) return [];
    return fs
      .readdirSync(dir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => readPostFile(series, f.replace(/\.md$/, "")))
      .filter((p): p is ArticlePost => Boolean(p))
      .sort((a, b) => a.part - b.part || a.title.localeCompare(b.title, "zh"));
  } catch (err) {
    console.error(`[articles] list posts failed series=${series}`, err);
    return [];
  }
}

function docToSeries(doc: CmsDoc): ArticleSeries {
  return {
    slug: doc.slug,
    title: doc.title,
    summary: doc.summary,
    techIps: asStringArray(doc.tech_ips),
    order: doc.order,
    body: doc.body.trim(),
  };
}

function docToPost(doc: CmsDoc): ArticlePost | null {
  const series = (doc.series || "").trim();
  if (!series) {
    logPortal("warn", "articles_post_missing_series", { slug: doc.slug });
    return null;
  }
  const body = doc.body.trim();
  return {
    slug: doc.slug,
    series,
    title: doc.title,
    summary: doc.summary,
    subtitle: String(doc.subtitle ?? ""),
    image: resolveCmsMediaUrl(String(doc.image ?? "")),
    part: Number(doc.part ?? doc.order ?? 0),
    techIps: asStringArray(doc.tech_ips),
    publishedAt: parsePublishedAt(doc.published_at) || parsePublishedAt(doc.updatedAt),
    readingMinutes: estimateReadingMinutes(body),
    body,
  };
}

export async function listSeries(): Promise<ArticleSeries[]> {
  if (isCmsMockMode()) return listSeriesLocal();
  try {
    const { fetchCmsDocs } = await import("@/lib/cms-client");
    const docs = await fetchCmsDocs("articleSeries");
    logPortal("info", "articles_series_cms", { count: docs.length });
    return docs.map(docToSeries).sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, "zh"));
  } catch (err) {
    logPortal("error", "articles_series_cms_failed", {
      err: String(err),
      kind: isCmsRequestError(err) ? err.kind : "unknown",
    });
    if (allowLocalContentFallback()) {
      logPortal("warn", "articles_series_local_fallback", {});
      return listSeriesLocal();
    }
    throw err;
  }
}

export async function getSeries(slug: string): Promise<ArticleSeries | null> {
  if (isCmsMockMode()) return readSeriesFile(slug);
  try {
    const { fetchCmsDoc } = await import("@/lib/cms-client");
    const doc = await fetchCmsDoc("articleSeries", slug);
    return docToSeries(doc);
  } catch (err) {
    if (isCmsRequestError(err) && err.kind === "not_found") return null;
    logPortal("error", "articles_series_get_cms_failed", { slug, err: String(err) });
    if (allowLocalContentFallback()) return readSeriesFile(slug);
    throw err;
  }
}

export async function listPosts(series: string): Promise<ArticlePost[]> {
  if (isCmsMockMode()) return listPostsLocal(series);
  try {
    const { fetchCmsDocs } = await import("@/lib/cms-client");
    const docs = await fetchCmsDocs("articles");
    return docs
      .map(docToPost)
      .filter((p): p is ArticlePost => p != null && p.series === series)
      .sort((a, b) => a.part - b.part || a.title.localeCompare(b.title, "zh"));
  } catch (err) {
    logPortal("error", "articles_posts_cms_failed", { series, err: String(err) });
    if (allowLocalContentFallback()) return listPostsLocal(series);
    throw err;
  }
}

export async function getPost(series: string, slug: string): Promise<ArticlePost | null> {
  if (isCmsMockMode()) return readPostFile(series, slug);
  try {
    const { fetchCmsDoc } = await import("@/lib/cms-client");
    const doc = await fetchCmsDoc("articles", slug);
    const post = docToPost(doc);
    if (!post || post.series !== series) return null;
    return post;
  } catch (err) {
    if (isCmsRequestError(err) && err.kind === "not_found") return null;
    logPortal("error", "articles_post_get_cms_failed", { series, slug, err: String(err) });
    if (allowLocalContentFallback()) return readPostFile(series, slug);
    throw err;
  }
}

export async function listPostsByTechIp(
  techIp: string
): Promise<Array<ArticlePost & { seriesTitle: string }>> {
  const needle = techIp.trim();
  if (!needle) return [];
  const seriesList = await listSeries();
  const out: Array<ArticlePost & { seriesTitle: string }> = [];
  for (const series of seriesList) {
    const posts = await listPosts(series.slug);
    for (const post of posts) {
      const ips = post.techIps.length ? post.techIps : series.techIps;
      if (ips.includes(needle)) {
        out.push({ ...post, seriesTitle: series.title });
      }
    }
  }
  logPortal("info", "articles_by_tech_ip", { techIp: needle, count: out.length });
  return out.sort((a, b) => a.series.localeCompare(b.series) || a.part - b.part);
}

export async function listSeriesByTechIp(techIp: string): Promise<ArticleSeries[]> {
  const needle = techIp.trim();
  if (!needle) return [];
  const seriesList = await listSeries();
  const matched: ArticleSeries[] = [];
  for (const series of seriesList) {
    if (series.techIps.includes(needle)) {
      matched.push(series);
      continue;
    }
    const posts = await listPosts(series.slug);
    if (posts.some((p) => p.techIps.includes(needle))) matched.push(series);
  }
  return matched;
}
