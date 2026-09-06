import { HubPageClient } from "@/components/admin/HubPageClient";
import { getCurrentSiteId } from "@/lib/site-context";
import { ensurePortalSettings } from "@/lib/ensure-portal";
import { prisma } from "@/lib/prisma";
import { listSiteMedia } from "@/lib/media-list";
import { asRecord, type DocumentStatus } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HubAdminPage() {
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") {
    return (
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">Hub 编排</h2>
        <p className="text-sm text-zinc-500">仅 Aiforworld 门户使用，请先切换站点。</p>
      </div>
    );
  }
  const [settings, docs, mediaItems] = await Promise.all([
    ensurePortalSettings(siteId),
    prisma.document.findMany({
      where: { siteId, collection: { in: ["hub", "techIP"] } },
    }),
    listSiteMedia(siteId),
  ]);
  const cards = docs
    .map((doc) => {
      const fm = asRecord(doc.frontmatter);
      return {
        id: doc.id,
        slug: doc.slug,
        title: doc.title,
        subtitle: String(fm.subtitle ?? ""),
        summary: String(fm.summary ?? ""),
        image: String(fm.image ?? ""),
        status: doc.status as DocumentStatus,
        order: Number(fm.order ?? 0),
        collection: doc.collection as "hub" | "techIP",
      };
    })
    .sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Hub 编排</h2>
      <HubPageClient sections={settings.hubSections} cards={cards} mediaItems={mediaItems} />
    </div>
  );
}
