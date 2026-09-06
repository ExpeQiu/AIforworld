import fs from "fs";
import matter from "gray-matter";
import type { DocumentInput } from "@/lib/services/documents";
import type { DocumentStatus } from "@/lib/utils";
import { asRecord } from "@/lib/utils";

export function readDocFile(filePath: string, status: DocumentStatus = "DRAFT"): DocumentInput {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在：${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  const { data, content } = matter(raw);
  const fm = normalizeFrontmatter(asRecord(data));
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

function normalizeFrontmatter(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      out[key] = value.toISOString().slice(0, 10);
    } else {
      out[key] = value;
    }
  }
  return out;
}
