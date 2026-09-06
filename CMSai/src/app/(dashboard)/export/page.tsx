import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ExportPanel } from "@/components/admin/ExportPanel";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";

export const dynamic = "force-dynamic";

export default async function ExportPage() {
  const siteId = await getCurrentSiteId();
  const jobs = await prisma.exportJob.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">导出 / 校验</h2>
      <Card>
        <ExportPanel />
      </Card>
      <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-50 text-zinc-500">
            <tr>
              <th className="px-4 py-2 font-medium">时间</th>
              <th className="px-4 py-2 font-medium">状态</th>
              <th className="px-4 py-2 font-medium">篇数</th>
              <th className="px-4 py-2 font-medium">verify</th>
              <th className="px-4 py-2 font-medium">日志</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id} className="border-t border-zinc-100">
                <td className="px-4 py-2">{job.createdAt.toISOString().replace("T", " ").slice(0, 19)}</td>
                <td className="px-4 py-2">
                  <Badge
                    tone={job.status === "SUCCESS" ? "green" : job.status === "FAILED" ? "red" : "amber"}
                  >
                    {job.status}
                  </Badge>
                </td>
                <td className="px-4 py-2">{job.exported}</td>
                <td className="px-4 py-2">{job.verifyCode ?? "—"}</td>
                <td className="px-4 py-2 font-mono text-xs text-zinc-500">
                  {job.error || job.logPath || "—"}
                </td>
              </tr>
            ))}
            {jobs.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-zinc-500" colSpan={5}>
                  尚无导出任务
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
