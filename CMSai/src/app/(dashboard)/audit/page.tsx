import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const siteId = await getCurrentSiteId();
  const logs = await prisma.auditLog.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">审计</h2>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-500">
            <tr>
              <th className="px-4 py-2 font-medium">时间</th>
              <th className="px-4 py-2 font-medium">操作者</th>
              <th className="px-4 py-2 font-medium">动作</th>
              <th className="px-4 py-2 font-medium">详情</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((row) => (
              <tr key={row.id} className="border-t border-zinc-100">
                <td className="px-4 py-2">{row.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
                <td className="px-4 py-2">{row.actor}</td>
                <td className="px-4 py-2">{row.action}</td>
                <td className="px-4 py-2 text-zinc-500">{row.detail}</td>
              </tr>
            ))}
            {logs.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={4}>
                  暂无审计记录
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
