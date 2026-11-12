import { DocumentForm } from "@/components/admin/DocumentForm";
import { getCurrentSite, getCurrentSiteId } from "@/lib/site-context";
import { siteFieldOptions } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { prisma } from "@/lib/prisma";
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

export default async function NewDocPage({
  searchParams,
}: {
  searchParams: Promise<{ collection?: string }>;
}) {
  const siteId = await getCurrentSiteId();
  const site = await getCurrentSite();
  const def = getSiteDef(siteId);
  if (!site || !def) return null;
  const params = await searchParams;
  const [siblings, mediaItems, portalOpts, resumeOpts] = await Promise.all([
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

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">新建文档</h2>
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
        defaultCollection={params.collection}
      />
    </div>
  );
}
