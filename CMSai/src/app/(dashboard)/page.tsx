import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef, SITE_DEFS } from "@/lib/sites-config";
import { portalCollectionHref, portalCollectionLabel } from "@/lib/portal-labels";
import { resumeCollectionHref, resumeCollectionLabel } from "@/lib/resume-labels";
import { WikiOverviewSwitch } from "@/components/admin/WikiOverviewSwitch";
import { asRecord } from "@/lib/utils";

export const dynamic = "force-dynamic";

const WIKI_IDS = SITE_DEFS.filter((s) => s.kind === "wiki").map((s) => s.id);

const RESUME_LINKS = [
  { href: "/profile", label: "档案" },
  { href: "/timeline", label: "时间轴" },
  { href: "/skills", label: "技能" },
  { href: "/projects", label: "项目" },
  { href: "/media", label: "媒体库" },
] as const;

export default async function OverviewPage() {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  const kind = def?.kind ?? "wiki";

  if (kind === "wiki") {
    const wikiStats = await Promise.all(
      WIKI_IDS.map(async (id) => {
        const [total, drafts, published, lastJob, site] = await Promise.all([
          prisma.document.count({ where: { siteId: id } }),
          prisma.document.count({ where: { siteId: id, status: "DRAFT" } }),
          prisma.document.count({ where: { siteId: id, status: "PUBLISHED" } }),
          prisma.exportJob.findFirst({ where: { siteId: id }, orderBy: { createdAt: "desc" } }),
          prisma.site.findUnique({ where: { id }, select: { name: true } }),
        ]);
        return {
          id,
          name: site?.name || id,
          total,
          drafts,
          published,
          lastJob: lastJob ? `${lastJob.status} · ${lastJob.exported} 篇` : "尚无",
        };
      })
    );

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold">Wiki 组概览</h2>
          <p className="text-sm text-[var(--muted)]">四座 Wiki 共用维护壳；点击卡片切换当前子站</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {wikiStats.map((w) => (
            <WikiOverviewSwitch key={w.id} siteId={w.id} active={w.id === siteId}>
              <p className="text-sm font-medium">{w.name}</p>
              <p className="mt-2 text-3xl font-semibold">{w.total}</p>
              <p className="text-sm text-[var(--muted)]">
                已发布 {w.published} · 草稿 {w.drafts}
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">最近导出：{w.lastJob}</p>
            </WikiOverviewSwitch>
          ))}
        </div>
        <div className="flex gap-3 text-sm">
          <Link className="text-[#2f5d3a] hover:underline" href="/docs">
            当前站文档
          </Link>
          <Link className="text-[#2f5d3a] hover:underline" href="/export">
            导出并校验
          </Link>
        </div>
      </div>
    );
  }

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
      select: { id: true, title: true, slug: true, status: true, collection: true, updatedAt: true, frontmatter: true },
    }),
  ]);

  const isPortal = kind === "portal";
  const isResume = kind === "resume";
  const isProduct = kind === "product";

  let linkGaps: string[] = [];
  if (isResume) {
    const projects = await prisma.document.findMany({
      where: { siteId, collection: "projects" },
      select: { slug: true, title: true, frontmatter: true },
    });
    linkGaps = projects
      .filter((p) => {
        const fm = asRecord(p.frontmatter);
        const boards = Array.isArray(fm.boards) ? fm.boards : [];
        const skills = Array.isArray(fm.skills) ? fm.skills : [];
        return boards.length === 0 || skills.length === 0;
      })
      .map((p) => p.title || p.slug)
      .slice(0, 8);
  }

  const collectionLabel = isPortal
    ? portalCollectionLabel
    : isResume || isProduct
      ? resumeCollectionLabel
      : (c: string) => c;
  const collectionHref = isPortal
    ? portalCollectionHref
    : isResume
      ? resumeCollectionHref
      : isProduct
        ? (c: string) => (c === "products" ? "/products" : `/docs?collection=${c}`)
        : (c: string) => `/docs?collection=${c}`;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">
        {isPortal ? "门户概览" : isResume ? "履历概览" : isProduct ? "产品概览" : "站点概览"}
      </h2>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <p className="text-sm text-[var(--muted)]">文档总数</p>
          <p className="text-3xl font-semibold">{total}</p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">已发布 / 草稿</p>
          <p className="text-3xl font-semibold">
            {published} / {drafts}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-[var(--muted)]">最近导出</p>
          <p className="text-lg font-medium">
            {lastJob ? `${lastJob.status} · ${lastJob.exported} 篇` : "尚无"}
          </p>
        </Card>
      </div>
      <Card>
        <p className="mb-3 text-sm font-medium">按集合</p>
        <div className="flex flex-wrap gap-2">
          {grouped.map((g) => (
            <Link key={g.collection} href={collectionHref(g.collection)}>
              <Badge tone="sky">
                {collectionLabel(g.collection)} {g._count._all}
              </Badge>
            </Link>
          ))}
        </div>
      </Card>
      {isResume && linkGaps.length > 0 ? (
        <Card>
          <p className="mb-2 text-sm font-medium text-amber-800">挂接不全的项目</p>
          <p className="mb-2 text-xs text-[var(--muted)]">缺少 boards 或 skills</p>
          <ul className="space-y-1 text-sm">
            {linkGaps.map((title) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
        </Card>
      ) : null}
      <Card>
        <p className="mb-3 text-sm font-medium">最近更新</p>
        <ul className="space-y-2 text-sm">
          {recent.map((doc) => (
            <li key={doc.id} className="flex items-center justify-between gap-3">
              <Link className="hover:underline" href={`/docs/${doc.id}`}>
                {doc.title}
              </Link>
              <span className="shrink-0 text-xs text-[var(--muted)]">
                {collectionLabel(doc.collection)} · {doc.status} ·{" "}
                {doc.updatedAt.toISOString().slice(0, 10)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
      <div className="flex flex-wrap gap-3 text-sm">
        {isPortal ? (
          <>
            <Link className="text-[#2f5d3a] hover:underline" href="/hub">
              知识枢纽
            </Link>
            <Link className="text-[#2f5d3a] hover:underline" href="/content">
              内容
            </Link>
            <Link className="text-[#2f5d3a] hover:underline" href="/creative">
              创意
            </Link>
            <Link className="text-[#2f5d3a] hover:underline" href="/media">
              媒体库
            </Link>
            <Link className="text-[#2f5d3a] hover:underline" href="/map">
              知识地图
            </Link>
          </>
        ) : isResume ? (
          RESUME_LINKS.map((item) => (
            <Link key={item.href} className="text-[#2f5d3a] hover:underline" href={item.href}>
              {item.label}
            </Link>
          ))
        ) : kind === "product" ? (
          <Link className="text-[#2f5d3a] hover:underline" href="/products">
            产品
          </Link>
        ) : (
          <>
            <Link className="text-[#2f5d3a] hover:underline" href="/docs">
              管理文档
            </Link>
            <Link className="text-[#2f5d3a] hover:underline" href="/media">
              媒体库
            </Link>
          </>
        )}
        <Link className="text-[#2f5d3a] hover:underline" href="/export">
          导出并校验
        </Link>
        <Link className="text-[#2f5d3a] hover:underline" href="/sites">
          站点配置
        </Link>
        {isPortal ? (
          <a
            className="text-[#2f5d3a] hover:underline"
            href={process.env.PORTAL_PUBLIC_URL || "http://127.0.0.1:3010"}
            target="_blank"
            rel="noopener noreferrer"
          >
            打开门户
          </a>
        ) : null}
        {isResume ? (
          <a
            className="text-[#2f5d3a] hover:underline"
            href={process.env.RESUME_PUBLIC_URL || "http://127.0.0.1:3011"}
            target="_blank"
            rel="noopener noreferrer"
          >
            打开履历站
          </a>
        ) : null}
      </div>
    </div>
  );
}
