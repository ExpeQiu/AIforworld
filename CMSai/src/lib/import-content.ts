import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { parseCatalogTs, readMarkdownFile, walkMarkdown } from "@/lib/md-io";
import { resolveSitePaths, SITE_DEFS } from "@/lib/sites-config";
import { parseFrontmatter } from "@/lib/schema/registry";
import { computeContentHash, nextReviewStatus } from "@/lib/review";
import { ensureSite } from "@/lib/services/sites";
import { normalizeFrontmatter, toFrontmatterText } from "@/lib/utils";

export async function importSiteContent(siteId: string, overwrite = false) {
  const def = SITE_DEFS.find((s) => s.id === siteId);
  if (!def) throw new Error(`未知站点 ${siteId}`);
  const { contentRoot, rootPath } = resolveSitePaths(def);
  if (!contentRoot || !fs.existsSync(contentRoot)) {
    log("warn", "import_skip_missing_root", { siteId, contentRoot });
    return { imported: 0, skipped: 0, siteId };
  }
  await ensureSite(def);

  const catalogBySlug = new Map<
    string,
    { subtitle?: string; image?: string; group?: string; order?: number }
  >();
  if (def.kind === "portal") {
    const catalogFile = path.join(rootPath, "src/lib/catalog.ts");
    if (fs.existsSync(catalogFile)) {
      parseCatalogTs(fs.readFileSync(catalogFile, "utf8")).forEach((item, index) => {
        catalogBySlug.set(item.slug, { ...item, order: index + 1 });
      });
    }
  }

  let imported = 0;
  let skipped = 0;
  const files = walkMarkdown(contentRoot);
  for (const full of files) {
    const doc = readMarkdownFile(contentRoot, full, siteId);
    if (!doc) continue;
    const existing = await prisma.document.findUnique({
      where: { siteId_collection_slug: { siteId, collection: doc.collection, slug: doc.slug } },
    });
    if (existing && !overwrite) {
      skipped += 1;
      continue;
    }

    const extra = catalogBySlug.get(doc.slug);
    const frontmatter = normalizeFrontmatter({
      ...doc.data,
      title: String(doc.data.title ?? (doc.collection === "profile" ? doc.data.name : doc.slug) ?? doc.slug),
      slug: doc.slug,
    }) as Record<string, unknown>;
    if (def.kind === "portal" || def.kind === "resume" || def.kind === "product") {
      frontmatter.collection = doc.collection;
    }
    if (def.kind === "portal") {
      frontmatter.summary = String(doc.data.summary ?? "");
      if (extra?.subtitle) frontmatter.subtitle = extra.subtitle;
      if (extra?.image) frontmatter.image = extra.image;
      if (extra?.group) frontmatter.group = extra.group;
      if (extra?.order != null) frontmatter.order = extra.order;
    }
    if (def.kind === "resume" && doc.collection === "profile") {
      frontmatter.name = String(frontmatter.name ?? frontmatter.title ?? "");
      frontmatter.title = String(frontmatter.name);
      frontmatter.slug = "profile";
    }
    if (def.kind === "resume" || def.kind === "product") {
      const parsed = parseFrontmatter(siteId, frontmatter);
      if (!parsed.success) {
        throw new Error(`${doc.relPath}: ${parsed.error}`);
      }
      Object.assign(frontmatter, parsed.data);
    }

    const title = String(frontmatter.title ?? doc.slug);
    const frontmatterText = toFrontmatterText(frontmatter);
    const nextHash = computeContentHash(title, doc.body);
    if (existing) {
      // 审核模型：导入不再自动 PUBLISHED。
      // 内容相对「上次批准的指纹」有变 -> 回到待审；已发布的线上页不因内容变更被自动撤下
      // （否则 export 会把它从 content/ 裁掉，造成线上掉页）。
      const prevHash = existing.approvedHash ?? computeContentHash(existing.title, existing.body);
      const reviewStatus = nextReviewStatus(existing, prevHash, nextHash);
      await prisma.document.update({
        where: { id: existing.id },
        data: {
          collection: doc.collection,
          title,
          body: doc.body,
          frontmatter: frontmatterText,
          ...(reviewStatus === "APPROVED"
            ? { approvedHash: existing.approvedHash ?? nextHash }
            : { reviewStatus, reviewedAt: null, reviewedBy: null }),
        },
      });
    } else {
      await prisma.document.create({
        data: {
          siteId,
          slug: doc.slug,
          collection: doc.collection,
          title,
          body: doc.body,
          frontmatter: frontmatterText,
          status: "DRAFT",
          reviewStatus: "PENDING",
        },
      });
    }
    imported += 1;
  }

  log("info", "import_done", { siteId, imported, skipped, files: files.length });
  return { imported, skipped, siteId };
}

export async function importAllSites(overwrite = false) {
  const results = [];
  for (const def of SITE_DEFS) {
    results.push(await importSiteContent(def.id, overwrite));
  }
  return results;
}
