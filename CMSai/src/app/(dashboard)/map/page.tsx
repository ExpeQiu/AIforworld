import { MapEditor } from "@/components/admin/MapEditor";
import { getCurrentSiteId } from "@/lib/site-context";
import { ensurePortalMap } from "@/lib/ensure-portal";

export const dynamic = "force-dynamic";

export default async function MapAdminPage() {
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") {
    return (
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">知识地图</h2>
        <p className="text-sm text-zinc-500">知识地图仅用于 Aiforworld 门户，请先切换站点。</p>
      </div>
    );
  }
  const domains = await ensurePortalMap(siteId);
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">知识地图</h2>
      <p className="text-sm text-zinc-500">领域与技术节点会通过公开 API 提供给门户 `/map`。</p>
      <MapEditor
        domains={domains.map((d) => ({
          id: d.id,
          domainKey: d.domainKey,
          name: d.name,
          order: d.order,
          backgroundImage: d.backgroundImage || "",
          techniques: d.techniques.map((t) => ({
            id: t.id,
            techniqueKey: t.techniqueKey,
            name: t.name,
            description: t.description,
            keyInnovation: t.keyInnovation || "",
            coverImage: t.coverImage || "",
            order: t.order,
            parentId: t.parentId || "",
          })),
        }))}
      />
    </div>
  );
}
