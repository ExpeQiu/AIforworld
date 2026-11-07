import matter from "gray-matter";
import { inferResumeCollection } from "@/lib/content-path";
import type { DocumentInput } from "@/lib/services/documents";
import { asRecord, normalizeFrontmatter, type DocumentStatus } from "@/lib/utils";

/** 从 Markdown 字符串（含 frontmatter）解析 DocumentInput；可选 filePath 仅用于履历集合推断 */
export function parseMarkdownDocument(
  raw: string,
  status: DocumentStatus = "DRAFT",
  filePath?: string
): DocumentInput {
  const { data, content } = matter(raw);
  const fm = normalizeFrontmatter(asRecord(data)) as Record<string, unknown>;
  if (!fm.collection && filePath) {
    const inferred = inferResumeCollection(filePath);
    if (inferred) fm.collection = inferred;
  }
  if (fm.collection === "profile") {
    if (!fm.slug) fm.slug = "profile";
    if (!fm.title && typeof fm.name === "string") fm.title = fm.name;
  }
  const slug = String(fm.slug || "").trim();
  const title = String(fm.title || "").trim();
  if (!slug) throw new Error("frontmatter 缺少 slug");
  if (!title) throw new Error("frontmatter 缺少 title");
  return {
    slug,
    title,
    body: content.replace(/^\s+/, ""),
    status,
    frontmatter: fm,
  };
}
