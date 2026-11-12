import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DocsFilters } from "@/components/admin/DocsFilters";
import { DocsTable } from "@/components/admin/DocsTable";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { listCollections } from "@/lib/content-path";
import { getSiteDef } from "@/lib/sites-config";
import { asRecord, str } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 30;

export default async function DocsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; collection?: string; q?: string; page?: string }>;
}) {
  const siteId = await getCurrentSiteId();
  const kind = getSiteDef(siteId)?.kind;
  const isPortal = kind === "portal";
  const isResume = kind === "resume" || kind === "product";
  const params = await searchParams;
  const page = Math.max(1, Number(params.page || 1) || 1);
  const q = (params.q || "").trim();
  const where = {
    siteId,
    ...(params.status ? { status: params.status } : {}),
    ...(params.collection ? { collection: params.collection } : {}),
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

  const [total, docs] = await Promise.all([
    prisma.document.count({ where }),
    prisma.document.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const qs = new URLSearchParams();
  if (params.status) qs.set("status", params.status);
  if (params.collection) qs.set("collection", params.collection);
  if (q) qs.set("q", q);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">文档（{total}）</h2>
        <Link href="/docs/new">
          <Button>新建</Button>
        </Link>
      </div>
      <DocsFilters
        q={q}
        status={params.status || ""}
        collection={params.collection || ""}
        collections={listCollections(siteId)}
        labelCollections={isPortal || isResume}
        labelKind={isResume ? "resume" : "portal"}
      />
      <DocsTable
        rows={docs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          type: str(asRecord(doc.frontmatter).type || asRecord(doc.frontmatter).line),
        }))}
      />
      <div className="flex items-center gap-3 text-sm text-zinc-500">
        <span>
          第 {page} / {pages} 页
        </span>
        {page > 1 ? (
          <Link className="text-sky-700" href={`/docs?${qs.toString()}&page=${page - 1}`}>
            上一页
          </Link>
        ) : null}
        {page < pages ? (
          <Link className="text-sky-700" href={`/docs?${qs.toString()}&page=${page + 1}`}>
            下一页
          </Link>
        ) : null}
      </div>
    </div>
  );
}
