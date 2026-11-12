import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { DocsTable } from "@/components/admin/DocsTable";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import { asRecord, str } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CreativePage() {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (def?.kind !== "portal") redirect("/media");

  const [mediaDocs, portalDocs] = await Promise.all([
    prisma.document.findMany({
      where: { siteId, collection: "media" },
      orderBy: [{ updatedAt: "desc" }],
    }),
    prisma.document.findMany({
      where: { siteId, collection: "docs" },
      orderBy: [{ updatedAt: "desc" }],
    }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-semibold">创意</h2>
        <p className="text-sm text-[var(--muted)]">
          对齐门户 /media；文档区对应 #docs。图片上传与管理已迁至{" "}
          <Link href="/media" className="text-[#2f5d3a] hover:underline">
            媒体库
          </Link>
          ，可将素材发布为本页「创意素材」。
        </p>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">创意素材</h3>
          <div className="flex gap-2">
            <Link href="/media">
              <Button size="sm" variant="outline">
                媒体库
              </Button>
            </Link>
            <Link href="/docs/new?collection=media">
              <Button size="sm">新建素材页</Button>
            </Link>
          </div>
        </div>
        <DocsTable
          rows={mediaDocs.map((doc) => ({
            id: doc.id,
            title: doc.title,
            slug: doc.slug,
            collection: doc.collection,
            status: doc.status,
            updatedAt: doc.updatedAt.toISOString().slice(0, 10),
            type: str(asRecord(doc.frontmatter).subtitle),
            href: `/creative/view/${doc.id}`,
          }))}
        />
      </section>

      <section id="docs" className="scroll-mt-8 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium">门户文档</h3>
          <Link href="/docs/new?collection=docs">
            <Button size="sm" variant="outline">
              新建文档
            </Button>
          </Link>
        </div>
        <DocsTable
          rows={portalDocs.map((doc) => ({
            id: doc.id,
            title: doc.title,
            slug: doc.slug,
            collection: doc.collection,
            status: doc.status,
            updatedAt: doc.updatedAt.toISOString().slice(0, 10),
            type: "",
            href: `/creative/view/${doc.id}`,
          }))}
        />
      </section>
    </div>
  );
}
