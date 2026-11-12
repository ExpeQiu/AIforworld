import "./load-env";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";
import { SITE_DEFS, resolveSitePaths } from "../src/lib/sites-config";
import { importAllSites } from "../src/lib/import-content";
import { migrateResumeProducts } from "../src/lib/services/sites";
import { ensurePortalMap, ensurePortalSettings } from "../src/lib/ensure-portal";

async function main() {
  const password = process.env.SEED_ADMIN_PASSWORD;
  const identifier = process.env.ADMIN_USER || "admin";
  if (!password) {
    throw new Error("首次创建管理员请设置 SEED_ADMIN_PASSWORD，不要依赖缺省口令");
  }
  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { identifier },
    update: { passwordHash, name: "管理员" },
    create: { identifier, name: "管理员", passwordHash, role: "admin" },
  });

  for (const def of SITE_DEFS) {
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

  const migrated = await migrateResumeProducts();
  const results = await importAllSites(false);
  await ensurePortalSettings("aiforworld");
  await ensurePortalMap("aiforworld");
  console.log("[seed] admin + sites + import + portal defaults", JSON.stringify({ migrated, results }));
}

main()
  .catch((err) => {
    console.error("[seed] failed", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
