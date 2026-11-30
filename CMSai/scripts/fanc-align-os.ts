import "../prisma/load-env";
import { prisma } from "@/lib/prisma";
import { importSiteContent } from "@/lib/import-content";
import { setDocumentsStatus } from "@/lib/services/documents";

const SITE = "fanc-wiki";
const OS_SLUGS = new Set([
  "ai-hybrid-pricing-subscription-plus-service",
  "ai-innovation-studio-system",
  "company",
  "going-global-3-0-brand-trust",
  "granola-founder-chris-pedregal",
  "model-capability-to-enterprise-productivity",
  "organization",
  "pure-app-company-should-not-hire-algorithms",
  "reddit-decision-funnel-user-research",
  "strategy",
  "talent",
  "vertical-agent-structural-traps",
  "vertical-deep-water-70-30-selection",
]);

async function main() {
  const before = await prisma.document.groupBy({ by: ["status"], where: { siteId: SITE }, _count: true });
  console.log("BEFORE:", JSON.stringify(before));

  const imported = await importSiteContent(SITE, false);
  console.log("IMPORT:", JSON.stringify(imported));

  const published = await prisma.document.findMany({
    where: { siteId: SITE, status: "PUBLISHED" },
    select: { id: true, slug: true, collection: true },
  });
  const legacy = published.filter((d) => !OS_SLUGS.has(d.slug));
  console.log("PUBLISHED_AFTER_IMPORT:", published.length, "LEGACY_TO_UNPUBLISH:", legacy.length);

  if (legacy.length) {
    const res = await setDocumentsStatus({
      siteId: SITE,
      actor: "cli:openclaw",
      ids: legacy.map((d) => d.id),
      status: "DRAFT",
    });
    console.log("UNPUBLISH:", JSON.stringify(res));
  }

  const after = await prisma.document.groupBy({ by: ["status"], where: { siteId: SITE }, _count: true });
  console.log("AFTER:", JSON.stringify(after));

  const nowPublished = await prisma.document.findMany({
    where: { siteId: SITE, status: "PUBLISHED" },
    select: { slug: true, collection: true },
    orderBy: { slug: "asc" },
  });
  console.log("PUBLISHED_ROWS:", JSON.stringify(nowPublished));

  const legacyRows = await prisma.document.count({ where: { siteId: SITE, status: "DRAFT" } });
  console.log("DRAFT_ROWS:", legacyRows);

  const slugs = new Set(nowPublished.map((d) => d.slug));
  let relIssues = 0;
  for (const d of nowPublished) {
    const doc = await prisma.document.findFirst({
      where: { siteId: SITE, slug: d.slug, status: "PUBLISHED" },
    });
    const fm = String(doc?.frontmatter || "");
    const m = fm.match(/related:\s*\[([^\]]*)\]/);
    if (m) {
      for (const raw of m[1].split(",")) {
        const slug = raw.trim().replace(/^["\x27]|["\x27]$/g, "");
        if (slug && !slugs.has(slug)) {
          relIssues++;
          console.log("RELATED_MISSING:", d.slug, "->", slug);
        }
      }
    }
  }
  console.log("RELATED_ISSUES:", relIssues);
}

main()
  .catch((err) => {
    console.error("FAILED:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
