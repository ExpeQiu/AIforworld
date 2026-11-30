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

export function publishedExportRels(docs: CheckDoc[], siteId?: string): Set<string> {
  const rels = new Set<string>();
  for (const doc of docs) {
    if (doc.status !== "PUBLISHED") continue;
    const fm = asRecord(doc.frontmatter);
    const type = String(fm.type || "");
    const collection = type ? collectionFromType(type) : doc.collection;
    // articles 集合的导出路径依赖 series（articles/<series>/<slug>.md），
    // 与 export-content 保持一致，否则 check 会误报「缺少 series」。
    const series =
      collection === "articles" ? String(fm.series ?? "").trim() : "";
    try {
      rels.add(exportRelPath(collection, doc.slug, { series, siteId }));
    } catch {
      // 单篇缺 series 不应让整站 check 失败；该篇会在缺失导出检查里以 warn 呈现
    }
  }
  return rels;
}

export function relatedSlugSet(siteId: string, docs: Array<{ slug: string; collection: string }>, collection?: string) {
  const pool = (siteId === "resume" || siteId === "products") && collection ? docs.filter((doc) => doc.collection === collection) : docs;
  return new Set(pool.map((doc) => doc.slug));
}

const WIKI_SITES = new Set(["aiforworld", "ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"]);

export type DocRef = {
  siteId: string;
  collection: string;
  slug: string;
  status: string;
};

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String).map((item) => item.trim()).filter(Boolean) : [];
}

/** 产品站 skills 指向履历技能，wiki 指向门户或 Wiki 已发布文档。 */
export function productLinkIssues(
  docs: CheckDoc[],
  refs: DocRef[],
  opts?: { publishedOnly?: boolean }
): CheckIssue[] {
  const publishedOnly = opts?.publishedOnly !== false;
  const skillSlugs = new Set(
    refs
      .filter((ref) => ref.siteId === "resume" && ref.collection === "skills" && ref.status === "PUBLISHED")
      .map((ref) => ref.slug)
  );
  const publishedDocs = new Set(
    refs
      .filter((ref) => ref.status === "PUBLISHED")
      .map((ref) => `${ref.siteId}:${ref.collection}:${ref.slug}`)
  );
  const issues: CheckIssue[] = [];
  const source = publishedOnly ? docs.filter((doc) => doc.status === "PUBLISHED") : docs;
  for (const doc of source) {
    if (doc.collection !== "products") continue;
    const fm = asRecord(doc.frontmatter);
    const missingSkills = stringList(fm.skills).filter((slug) => !skillSlugs.has(slug));
    if (missingSkills.length) {
      issues.push({
        level: "error",
        siteId: "products",
        slug: doc.slug,
        message: `skills 在履历站不存在: ${missingSkills.join(", ")}`,
      });
    }
    const wiki = Array.isArray(fm.wiki) ? fm.wiki : [];
    for (const item of wiki) {
      const row = asRecord(item);
      const label = String(row.label || "").trim();
      const site = String(row.site || "").trim();
      const type = String(row.type || "").trim();
      const slug = String(row.slug || "").trim();
      if (!label || !site || !type || !slug) {
        issues.push({
          level: "error",
          siteId: "products",
          slug: doc.slug,
          message: "wiki 条目缺少 label、site、type 或 slug",
        });
        continue;
      }
      if (!WIKI_SITES.has(site)) {
        issues.push({
          level: "error",
          siteId: "products",
          slug: doc.slug,
          message: `wiki 站点无法核对: ${site}`,
        });
        continue;
      }
      const key = `${site}:${collectionFromType(type)}:${slug}`;
      if (!publishedDocs.has(key)) {
        issues.push({
          level: "error",
          siteId: "products",
          slug: doc.slug,
          message: `wiki 不存在: ${site}/${type}/${slug}`,
        });
      }
    }
  }
  return issues;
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
