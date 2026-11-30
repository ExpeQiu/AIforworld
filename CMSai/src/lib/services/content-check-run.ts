import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { asRecord } from "@/lib/utils";
import { getSiteDef, resolveSitePaths, SITE_DEFS } from "@/lib/sites-config";
import { readManifest } from "@/lib/export-release";
import { walkMarkdown } from "@/lib/md-io";
import {
  missingExportIssues,
  publishedExportRels,
  productLinkIssues,
  relatedIssues,
  staleExportIssues,
  type CheckDoc,
  type CheckIssue,
} from "@/lib/services/content-check";

function toCheckDoc(doc: {
  slug: string;
  collection: string;
  status: string;
  frontmatter: string;
}): CheckDoc {
  return {
    slug: doc.slug,
    collection: doc.collection,
    status: doc.status,
    frontmatter: asRecord(doc.frontmatter),
  };
}

function existingRels(contentRoot: string): Set<string> {
  if (!contentRoot || !fs.existsSync(contentRoot)) return new Set();
  return new Set(
    walkMarkdown(contentRoot).map((full) => path.relative(contentRoot, full).replace(/\\/g, "/"))
  );
}

export async function checkSiteContent(siteId: string): Promise<{
  siteId: string;
  issues: CheckIssue[];
  skipped: string[];
}> {
  const def = getSiteDef(siteId);
  if (!def) throw new Error(`未知站点 ${siteId}`);
  const skipped: string[] = [];
  const docs = (
    await prisma.document.findMany({
      where: { siteId },
      select: { slug: true, collection: true, status: true, frontmatter: true },
    })
  ).map(toCheckDoc);

  const issues = relatedIssues(siteId, docs);
  if (siteId === "products") {
    const refs = await prisma.document.findMany({
      where: {
        status: "PUBLISHED",
        siteId: { in: ["resume", "aiforworld", "ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"] },
      },
      select: { siteId: true, collection: true, slug: true, status: true },
    });
    const linkIssues = productLinkIssues(docs, refs);
    issues.push(...linkIssues);
    log("info", "product_link_check", {
      siteId,
      refs: refs.length,
      issues: linkIssues.length,
    });
  }
  const { contentRoot } = resolveSitePaths(def);
  if (!contentRoot || !fs.existsSync(contentRoot)) {
    skipped.push("content-dir");
    log("info", "content_check_skip_dir", { siteId, contentRoot });
    return { siteId, issues, skipped };
  }

  const publishedRels = publishedExportRels(docs, siteId);
  const onDisk = existingRels(contentRoot);
  const manifest = readManifest(contentRoot);
  const managed = manifest ? Object.keys(manifest.files) : [];
  if (managed.length) {
    issues.push(...staleExportIssues(siteId, publishedRels, managed));
  }
  issues.push(...missingExportIssues(siteId, publishedRels, onDisk));
  log("info", "content_check_done", { siteId, issues: issues.length, skipped });
  return { siteId, issues, skipped };
}

export async function checkAllSites(siteId?: string) {
  const ids = siteId ? [siteId] : SITE_DEFS.map((s) => s.id);
  const sites = [];
  const issues: CheckIssue[] = [];
  const skipped: string[] = [];
  for (const id of ids) {
    const result = await checkSiteContent(id);
    sites.push({ siteId: id, issueCount: result.issues.length, skipped: result.skipped });
    issues.push(...result.issues);
    skipped.push(...result.skipped.map((s) => `${id}:${s}`));
  }
  return { sites, issues, skipped, errorCount: issues.filter((i) => i.level === "error").length };
}
