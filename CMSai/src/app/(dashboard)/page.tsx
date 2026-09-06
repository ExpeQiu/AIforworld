import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const siteId = await getCurrentSiteId();
  const [total, drafts, published, lastJob, grouped, recent] = await Promise.all([
    prisma.document.count({ where: { siteId } }),
    prisma.document.count({ where: { siteId, status: "DRAFT" } }),
    prisma.document.count({ where: { siteId, status: "PUBLISHED" } }),
    prisma.exportJob.findFirst({ where: { siteId }, orderBy: { createdAt: "desc" } }),
    prisma.document.groupBy({
      by: ["collection"],
      where: { siteId },
      _count: { _all: true },
      orderBy: { collection: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId },
      orderBy: { updatedAt: "desc" },
      take: 8,
      select: { id: true, title: true, slug: true, status: true, collection: true, updatedAt: true },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">站点概览</h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-zinc-500">文档总数</p>
          <p className="text-3xl font-semibold">{total}</p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-500">已发布 / 草稿</p>
          <p className="text-3xl font-semibold">
            {published} / {drafts}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-zinc-500">最近导出</p>
          <p className="text-lg font-medium">
            {lastJob ? `${lastJob.status} · ${lastJob.exported} 篇` : "尚无"}
          </p>
        </Card>
      </div>
      <Card>
        <p className="mb-3 text-sm font-medium">按集合</p>
        <div className="flex flex-wrap gap-2">
          {grouped.map((g) => (
            <Link key={g.collection} href={`/docs?collection=${g.collection}`}>
              <Badge tone="sky">
                {g.collection} {g._count._all}
              </Badge>
            </Link>
          ))}
        </div>
      </Card>
      <Card>
        <p className="mb-3 text-sm font-medium">最近更新</p>
        <ul className="space-y-2 text-sm">
          {recent.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3">
              <Link className="hover:underline" href={`/docs/${doc.id}`}>
                {doc.title}
              </Link>
              <span className="shrink-0 text-xs text-zinc-500">
                {doc.collection} · {doc.status} · {doc.updatedAt.toISOString().slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex gap-3 text-sm">
        <Link className="text-sky-700 hover:underline" href="/docs">
          管理文档
        </Link>
        <Link className="text-sky-700 hover:underline" href="/export">
          导出并校验
        </Link>
        <Link className="text-sky-700 hover:underline" href="/sites">
          站点配置
        </Link>
        {siteId === "aiforworld" ? (
          <>
            <Link className="text-sky-700 hover:underline" href="/map">
              知识地图
            </Link>
            <Link className="text-sky-700 hover:underline" href="/media">
              素材库
            </Link>
            <a
              className="text-sky-700 hover:underline"
              href={process.env.PORTAL_PUBLIC_URL || "http://127.0.0.1:3010"}
              target="_blank"
              rel="noopener noreferrer"
            >
              打开门户
            </a>
          </>
        ) : null}
      </div>
    </div>
  );
}
