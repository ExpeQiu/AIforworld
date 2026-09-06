import { DocumentForm } from "@/components/admin/DocumentForm";
import { getCurrentSite, getCurrentSiteId } from "@/lib/site-context";
import { siteFieldOptions } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { prisma } from "@/lib/prisma";
import { listSiteMedia } from "@/lib/media-list";

export const dynamic = "force-dynamic";

export default async function NewDocPage() {
  const siteId = await getCurrentSiteId();
  const site = await getCurrentSite();
  const def = getSiteDef(siteId);
  if (!site || !def) return null;
  const [siblings, mediaItems] = await Promise.all([
    prisma.document.findMany({
      where: { siteId },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    listSiteMedia(siteId),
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
      />
    </div>
  );
}
