import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { parseCatalogTs, readMarkdownFile, walkMarkdown } from "@/lib/md-io";
import { resolveSitePaths, SITE_DEFS } from "@/lib/sites-config";
import { toFrontmatterText } from "@/lib/utils";

export async function importSiteContent(siteId: string, overwrite = false) {
  const def = SITE_DEFS.find((s) => s.id === siteId);
  if (!def) throw new Error(`未知站点 ${siteId}`);
  const { contentRoot, rootPath } = resolveSitePaths(def);
  if (!contentRoot || !fs.existsSync(contentRoot)) {
    log("warn", "import_skip_missing_root", { siteId, contentRoot });
    return { imported: 0, skipped: 0, siteId };
  }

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
    const doc = readMarkdownFile(contentRoot, full);
    if (!doc) continue;
    const existing = await prisma.document.findUnique({
      where: { siteId_slug: { siteId, slug: doc.slug } },
    });
    if (existing && !overwrite) {
      skipped += 1;
      continue;
    }

    const extra = catalogBySlug.get(doc.slug);
    const frontmatter: Record<string, unknown> = {
      ...doc.data,
      title: String(doc.data.title ?? doc.slug),
      slug: doc.slug,
    };
    if (def.kind === "portal") {
      frontmatter.collection = doc.collection;
      frontmatter.summary = String(doc.data.summary ?? "");
      if (extra?.subtitle) frontmatter.subtitle = extra.subtitle;
      if (extra?.image) frontmatter.image = extra.image;
      if (extra?.group) frontmatter.group = extra.group;
      if (extra?.order != null) frontmatter.order = extra.order;
    }

    const title = String(frontmatter.title ?? doc.slug);
    if (existing) {
      await prisma.document.update({
        where: { id: existing.id },
        data: {
          collection: doc.collection,
          title,
          body: doc.body,
          frontmatter: toFrontmatterText(frontmatter),
          status: "PUBLISHED",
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
          frontmatter: toFrontmatterText(frontmatter),
          status: "PUBLISHED",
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
