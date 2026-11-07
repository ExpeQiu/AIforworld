import Link from "next/link";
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
        <h2 className="text-2xl font-semibold">知识枢纽</h2>
        <p className="text-sm text-[var(--muted)]">仅门户站点使用，请在侧栏切换到 Aiforworld。</p>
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
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">知识枢纽</h2>
          <p className="text-sm text-[var(--muted)]">分区显隐与卡片编排 · 对齐门户 /hub</p>
        </div>
        <div className="flex gap-3 text-sm">
          <Link className="text-[#2f5d3a] hover:underline" href="/docs?collection=hub">
            枢纽主题文档
          </Link>
          <Link className="text-[#2f5d3a] hover:underline" href="/docs?collection=techIP">
            能力 IP 文档
          </Link>
        </div>
      </div>
      <HubPageClient sections={settings.hubSections} cards={cards} mediaItems={mediaItems} />
    </div>
  );
}
