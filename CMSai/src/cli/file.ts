import fs from "fs";
import matter from "gray-matter";
import { inferResumeCollection } from "@/lib/content-path";
import type { DocumentInput } from "@/lib/services/documents";
import { asRecord, normalizeFrontmatter, type DocumentStatus } from "@/lib/utils";

export function readDocFile(filePath: string, status: DocumentStatus = "DRAFT"): DocumentInput {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在：${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const fm = normalizeFrontmatter(asRecord(data)) as Record<string, unknown>;
  if (!fm.collection) {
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
