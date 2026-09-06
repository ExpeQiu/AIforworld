import { Card } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { ensurePortalSettings } from "@/lib/ensure-portal";
import { SiteSettingsForm } from "@/components/admin/SiteSettingsForm";

export const dynamic = "force-dynamic";

export default async function SitesPage() {
  const siteId = await getCurrentSiteId();
  const sites = await prisma.site.findMany({ orderBy: { id: "asc" } });
  const counts = await prisma.document.groupBy({
    by: ["siteId"],
    _count: { _all: true },
  });
  const countMap = Object.fromEntries(counts.map((c) => [c.siteId, c._count._all]));
  const portalSettings = siteId === "aiforworld" ? await ensurePortalSettings(siteId) : null;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">站点</h2>
      <p className="text-sm text-zinc-500">路径来自环境变量，启动 / seed 时写入。改 `.env.local` 后重新 start 生效。</p>
      {portalSettings ? (
        <Card>
          <h3 className="mb-4 text-lg font-medium">Aiforworld 品牌与 Wiki 外链</h3>
          <SiteSettingsForm initial={portalSettings} />
        </Card>
      ) : (
        <p className="text-sm text-zinc-500">切换到 Aiforworld 后可编辑门户品牌设置。</p>
      )}
      <div className="grid gap-4">
        {sites.map((site) => (
          <Card key={site.id}>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium">{site.name}</p>
                <p className="text-xs text-zinc-500">
                  {site.id} · {site.kind} · {countMap[site.id] ?? 0} 篇
                </p>
              </div>
            </div>
            <dl className="mt-3 space-y-1 font-mono text-xs text-zinc-600">
              <div>
                <dt className="text-zinc-400">rootPath</dt>
                <dd>{site.rootPath || "（未配置）"}</dd>
              </div>
              <div>
                <dt className="text-zinc-400">contentRoot</dt>
                <dd>{site.contentRoot || "（未配置）"}</dd>
              </div>
              <div>
                <dt className="text-zinc-400">verify</dt>
                <dd>{site.verifyCommand}</dd>
              </div>
            </dl>
          </Card>
        ))}
      </div>
    </div>
  );
}
