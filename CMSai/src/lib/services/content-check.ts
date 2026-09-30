import crypto from "crypto";
import { collectionFromType, exportRelPath } from "@/lib/content-path";
import { missingRelated } from "@/lib/schema/registry";
import { asRecord } from "@/lib/utils";

export type CheckIssue = {
  level: "error" | "warn";
  siteId: string;
  slug?: string;
  rel?: string;
  message: string;
};

export type CheckDoc = {
  slug: string;
  collection: string;
  status: string;
  frontmatter: unknown;
};

export function fileHash(text: string) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

export function publishedExportRels(docs: CheckDoc[]): Set<string> {
  const rels = new Set<string>();
  for (const doc of docs) {
    if (doc.status !== "PUBLISHED") continue;
    const fm = asRecord(doc.frontmatter);
    const type = String(fm.type || "");
    const collection = type ? collectionFromType(type) : doc.collection;
    rels.add(exportRelPath(collection, doc.slug));
  }
  return rels;
}

export function relatedSlugSet(siteId: string, docs: Array<{ slug: string; collection: string }>, collection?: string) {
  const pool = siteId === "resume" && collection ? docs.filter((doc) => doc.collection === collection) : docs;
  return new Set(pool.map((doc) => doc.slug));
}

export function relatedIssues(siteId: string, docs: CheckDoc[]): CheckIssue[] {
  const published = docs.filter((d) => d.status === "PUBLISHED");
  const issues: CheckIssue[] = [];
  for (const doc of published) {
    const related = asRecord(doc.frontmatter).related;
    const missing = missingRelated(
      Array.isArray(related) ? related.map(String) : undefined,
      relatedSlugSet(siteId, published, doc.collection)
    );
    if (missing.length) {
      issues.push({
        level: "error",
        siteId,
        slug: doc.slug,
        message: `related 不存在: ${missing.join(", ")}`,
      });
    }
  }
  return issues;
}

export function staleExportIssues(
  siteId: string,
  publishedRels: Set<string>,
  managedRels: string[]
): CheckIssue[] {
  return managedRels
    .filter((rel) => !publishedRels.has(rel))
    .map((rel) => ({
      level: "error" as const,
      siteId,
      rel,
      message: "导出清单中的文件已撤回或删除，正式输出仍保留",
    }));
}

export function missingExportIssues(
  siteId: string,
  publishedRels: Set<string>,
  existingRels: Set<string>
): CheckIssue[] {
  return [...publishedRels]
    .filter((rel) => !existingRels.has(rel))
    .map((rel) => ({
      level: "warn" as const,
      siteId,
      rel,
      message: "已发布文档尚未出现在导出目录",
    }));
}
