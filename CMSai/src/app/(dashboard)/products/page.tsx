import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProductsAdmin } from "@/components/admin/ProductsAdmin";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";

export const dynamic = "force-dynamic";

export default async function ResumeProductsPage() {
  const siteId = await getCurrentSiteId();
  if (getSiteDef(siteId)?.kind !== "product") redirect("/docs");

  const docs = await prisma.document.findMany({
    where: { siteId, collection: "products" },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">产品</h2>
          <p className="text-sm text-[var(--muted)]">products · 自研 / SAP / SCRM · pd.aiforworld.cn/slug</p>
        </div>
        <Link href="/docs/new?collection=products">
          <Button>新建产品</Button>
        </Link>
      </div>
      <ProductsAdmin
        docs={docs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          frontmatter: doc.frontmatter,
        }))}
      />
    </div>
  );
}
