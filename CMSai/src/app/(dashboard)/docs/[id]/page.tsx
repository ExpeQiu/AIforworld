import { notFound } from "next/navigation";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { VersionList } from "@/components/admin/VersionList";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { siteFieldOptions } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { asRecord, type DocumentStatus } from "@/lib/utils";
import { listSiteMedia } from "@/lib/media-list";
import { PreviewLinks } from "@/components/admin/PreviewLinks";

export const dynamic = "force-dynamic";

export default async function EditDocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || doc.siteId !== siteId || !def) notFound();

  const [versions, siblings, mediaItems] = await Promise.all([
    prisma.documentVersion.findMany({
      where: { documentId: id },
      orderBy: { version: "desc" },
      take: 20,
    }),
    prisma.document.findMany({
      where: { siteId },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    listSiteMedia(siteId),
  ]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">编辑文档</h2>
        <DocumentForm
          siteId={siteId}
          kind={def.kind}
          options={siteFieldOptions(siteId)}
          slugOptions={siblings}
          mediaItems={mediaItems}
          initial={{
            id: doc.id,
            slug: doc.slug,
            title: doc.title,
            body: doc.body,
            status: doc.status as DocumentStatus,
            frontmatter: asRecord(doc.frontmatter),
          }}
        />
      </div>
      <aside className="space-y-3">
        {def.kind === "portal" ? (
          <div>
            <h3 className="mb-2 text-sm font-semibold text-zinc-600">门户预览</h3>
            <PreviewLinks collection={doc.collection} slug={doc.slug} status={doc.status} />
          </div>
        ) : null}
        <h3 className="text-sm font-semibold text-zinc-600">版本历史</h3>
        <VersionList
          documentId={doc.id}
          versions={versions.map((v) => ({
            id: v.id,
            version: v.version,
            title: v.title,
            status: v.status,
            createdAt: v.createdAt.toISOString().replace("T", " ").slice(0, 19),
          }))}
        />
      </aside>
    </div>
  );
}
