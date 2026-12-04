import fs from "fs";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { SITE_DEFS, getSiteDef, resolveSitePaths, type SiteDef } from "@/lib/sites-config";

export async function ensureSite(def: SiteDef) {
  const paths = resolveSitePaths(def);
  await prisma.site.upsert({
    where: { id: def.id },
    update: {
      name: def.name,
      kind: def.kind,
      rootPath: paths.rootPath,
      contentRoot: paths.contentRoot,
      verifyCommand: paths.verifyCommand,
    },
    create: {
      id: def.id,
      name: def.name,
      kind: def.kind,
      rootPath: paths.rootPath,
      contentRoot: paths.contentRoot,
      verifyCommand: paths.verifyCommand,
    },
  });
}

/** 履历里的产品稿改挂到产品站。目标 slug 已存在则跳过，避免唯一键冲突。 */
export async function migrateResumeProducts() {
  const docs = await prisma.document.findMany({
    where: { siteId: "resume", collection: "products" },
    select: { id: true, collection: true, slug: true },
  });
  let moved = 0;
  let skipped = 0;
  for (const doc of docs) {
    const clash = await prisma.document.findUnique({
      where: {
        siteId_collection_slug: { siteId: "products", collection: doc.collection, slug: doc.slug },
      },
      select: { id: true },
    });
    if (clash) {
      skipped += 1;
      continue;
    }
    await prisma.document.update({ where: { id: doc.id }, data: { siteId: "products" } });
    moved += 1;
  }
  if (moved || skipped) {
    log("info", "products_site_migrated", { moved, skipped });
  }
  return { moved, skipped };
}

export async function ensureSites() {
  const product = SITE_DEFS.find((def) => def.id === "products");
  if (product) {
    await ensureSite(product);
    await migrateResumeProducts();
  }
  const ids = SITE_DEFS.map((def) => def.id);
  const rows = await prisma.site.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true, rootPath: true },
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const pending = SITE_DEFS.filter((def) => {
    const row = byId.get(def.id);
    if (!row) return true;
    const paths = resolveSitePaths(def);
    return row.name !== def.name || row.rootPath !== paths.rootPath;
  });
  if (!pending.length) return;
  for (const def of pending) {
    await ensureSite(def);
  }
  log("info", "sites_ensured", { sites: pending.map((def) => def.id).join(",") });
}

export function listSites() {
  return SITE_DEFS.map((def) => {
    const paths = resolveSitePaths(def);
    return {
      id: def.id,
      name: def.name,
      kind: def.kind,
      envRoot: def.envRoot,
      rootPath: paths.rootPath,
      contentRoot: paths.contentRoot,
      rootExists: Boolean(paths.rootPath && fs.existsSync(paths.rootPath)),
      contentExists: Boolean(paths.contentRoot && fs.existsSync(paths.contentRoot)),
    };
  });
}

export async function healthCheck(demo = false) {
  const sites = listSites();
  if (demo) {
    return {
      db: "demo" as const,
      ok: true,
      sites,
    };
  }
  await prisma.site.count();
  return {
    db: "ok" as const,
    ok: true,
    sites,
  };
}

export function requireSite(siteId: string) {
  const def = getSiteDef(siteId);
  if (!def) return null;
  return def;
}
