/**
 * 2026-11-17: 只注册 Site 记录 (不建管理员, 不跑 importAllSites)
 *
 * 背景: prisma/seed.ts 需要 SEED_ADMIN_PASSWORD 才能跑 (刻意设计, 不给缺省口令),
 *       但 vault import 的前置只是 sites 表里有对应 siteId 记录 (外键约束)。
 *       这里做最小化初始化: 只 upsert SITE_DEFS 里的 Site 行。
 *
 * 用法: npx tsx scripts/ensure-sites.ts
 */
import "../prisma/load-env";
import { prisma } from "../src/lib/prisma";
import { SITE_DEFS, resolveSitePaths } from "../src/lib/sites-config";

async function main() {
  const results: Array<{ id: string; rootPath: string; contentRoot: string }> = [];
  for (const def of SITE_DEFS) {
    const paths = resolveSitePaths(def);
    const row = {
      name: def.name,
      kind: def.kind,
      rootPath: paths.rootPath,
      contentRoot: paths.contentRoot,
      verifyCommand: paths.verifyCommand,
    };
    await prisma.site.upsert({
      where: { id: def.id },
      update: row,
      create: { id: def.id, ...row },
    });
    results.push({ id: def.id, rootPath: paths.rootPath, contentRoot: paths.contentRoot });
  }
  console.log("[ensure-sites] ok", JSON.stringify(results, null, 2));
}

main()
  .catch((err) => {
    console.error("[ensure-sites] failed", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
