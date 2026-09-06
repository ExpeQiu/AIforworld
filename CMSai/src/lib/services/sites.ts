import fs from "fs";
import { prisma } from "@/lib/prisma";
import { SITE_DEFS, getSiteDef, resolveSitePaths } from "@/lib/sites-config";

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
