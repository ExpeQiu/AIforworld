import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArticlesAdmin } from "@/components/admin/ArticlesAdmin";
import { DocsFilters } from "@/components/admin/DocsFilters";
import { DocsTable } from "@/components/admin/DocsTable";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import { asRecord, str } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; collection?: string; q?: string }>;
}) {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (def?.kind !== "portal") redirect("/docs");

  const params = await searchParams;
  const q = (params.q || "").trim();
  const collectionFilter = params.collection || "";
  const statusFilter = params.status || "";

  const whereBase = {
    siteId,
    collection: collectionFilter
      ? collectionFilter
      : { in: ["articleSeries", "articles"] },
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(q
      ? {
          OR: [
            { title: { contains: q } },
            { slug: { contains: q } },
            { body: { contains: q } },
          ],
        }
      : {}),
  };

  const docs = await prisma.document.findMany({
    where: whereBase,
    orderBy: { updatedAt: "desc" },
  });

  const seriesDocs = docs.filter((d) => d.collection === "articleSeries");
  const articleDocs = docs.filter((d) => d.collection === "articles");
  const useGrouped = !collectionFilter || collectionFilter === "articleSeries" || collectionFilter === "articles";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">内容</h2>
          <p className="text-sm text-[var(--muted)]">系列长文 · 对齐门户 /articles</p>
        </div>
        <div className="flex gap-2">
          <Link href="/docs/new?collection=articleSeries">
            <Button variant="outline">新建系列</Button>
          </Link>
          <Link href="/docs/new?collection=articles">
            <Button>新建长文</Button>
          </Link>
        </div>
      </div>
      <DocsFilters
        q={q}
        status={statusFilter}
        collection={collectionFilter}
        collections={["articleSeries", "articles"]}
        action="/content"
        labelCollections
      />
      {useGrouped && !q ? (
        <ArticlesAdmin
          seriesDocs={seriesDocs.map((doc) => ({
            id: doc.id,
            title: doc.title,
            slug: doc.slug,
            collection: doc.collection,
            status: doc.status,
            updatedAt: doc.updatedAt.toISOString().slice(0, 10),
            frontmatter: doc.frontmatter,
          }))}
          articleDocs={articleDocs.map((doc) => ({
            id: doc.id,
            title: doc.title,
            slug: doc.slug,
            collection: doc.collection,
            status: doc.status,
            updatedAt: doc.updatedAt.toISOString().slice(0, 10),
            frontmatter: doc.frontmatter,
          }))}
        />
      ) : (
        <DocsTable
          rows={docs.map((doc) => ({
            id: doc.id,
            title: doc.title,
            slug: doc.slug,
            collection: doc.collection,
            status: doc.status,
            updatedAt: doc.updatedAt.toISOString().slice(0, 10),
            type: str(asRecord(doc.frontmatter).part),
          }))}
        />
      )}
    </div>
  );
}
