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

export async function ensureSites() {
  const ids = SITE_DEFS.map((def) => def.id);
  const count = await prisma.site.count({ where: { id: { in: ids } } });
  if (count >= ids.length) {
    const resume = await prisma.site.findUnique({ where: { id: "resume" }, select: { rootPath: true } });
    const expected = resolveSitePaths(SITE_DEFS.find((def) => def.id === "resume")!).rootPath;
    if (resume && resume.rootPath === expected) return;
  }
  for (const def of SITE_DEFS) {
    await ensureSite(def);
  }
  log("info", "sites_ensured", { sites: ids.join(",") });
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
