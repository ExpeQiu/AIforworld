import { notFound } from "next/navigation";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { VersionList } from "@/components/admin/VersionList";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { siteFieldOptions } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { asRecord, type DocumentStatus } from "@/lib/utils";
import { listSiteMedia } from "@/lib/media-list";
import { loadPortalDocOptions } from "@/lib/portal-doc-options";
import { loadProductDocOptions, loadResumeDocOptions } from "@/lib/resume-doc-options";

export const dynamic = "force-dynamic";

const EMPTY_RESUME = {
  skillOptions: [] as { slug: string; title: string }[],
  boardOptions: [] as { slug: string; title: string }[],
  productOptions: [] as { slug: string; title: string }[],
  stageOptions: [] as { slug: string; title: string }[],
};

export default async function EditDocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || doc.siteId !== siteId || !def) notFound();

  const [versions, siblings, mediaItems, portalOpts, resumeOpts] = await Promise.all([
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
    def.kind === "portal" ? loadPortalDocOptions(siteId) : Promise.resolve({ seriesOptions: [], techIpOptions: [] }),
    def.kind === "resume"
      ? loadResumeDocOptions(siteId)
      : def.kind === "product"
        ? loadProductDocOptions(siteId)
        : Promise.resolve(EMPTY_RESUME),
  ]);

  const fm = asRecord(doc.frontmatter);

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">编辑文档</h2>
      <DocumentForm
        siteId={siteId}
        kind={def.kind}
        options={siteFieldOptions(siteId)}
        slugOptions={siblings}
        mediaItems={mediaItems}
        seriesOptions={portalOpts.seriesOptions}
        techIpOptions={portalOpts.techIpOptions}
        skillOptions={resumeOpts.skillOptions}
        boardOptions={resumeOpts.boardOptions}
        productOptions={resumeOpts.productOptions}
        stageOptions={resumeOpts.stageOptions}
        initial={{
          id: doc.id,
          slug: doc.slug,
          title: doc.title,
          body: doc.body,
          status: doc.status as DocumentStatus,
          frontmatter: fm,
        }}
        aside={
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-[var(--muted)]">版本历史</h3>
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
          </div>
        }
      />
    </div>
  );
}
