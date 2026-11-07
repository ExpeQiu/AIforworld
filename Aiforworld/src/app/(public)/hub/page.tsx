import type { Metadata } from "next";
import Link from "next/link";
import { HubHome } from "@/components/web/HubHome";
import { catalogToCards } from "@/lib/catalog";
import { getProductsHref, getSiteSettings } from "@/lib/site";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "知识枢纽",
  description: "Aiforworld 知识枢纽：主题卡片总览与能力 IP 入口。",
};

export default async function HubPage() {
  const [hubCards, techIpCards, site] = await Promise.all([
    catalogToCards("hub"),
    catalogToCards("tech-ip"),
    getSiteSettings(),
  ]);
  const cardsByGroup = { hub: hubCards, "tech-ip": techIpCards } as const;
  const sections = [...site.hubSections]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order)
    .map((s) => ({ title: s.title, cards: cardsByGroup[s.group] ?? [] }));
  const moreLinks = [
    { label: "能力 IP", href: "/techIP" },
    { label: "内容", href: "/articles" },
    { label: "产品", href: getProductsHref() },
    { label: "创意", href: "/media" },
    { label: "知识地图", href: "/map" },
    ...site.wikiLinks.map((w) => ({ label: w.label, href: w.href })),
  ];

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-8 lg:px-12">
        <nav className="mb-2 text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <span>知识枢纽</span>
        </nav>
        <h1 className="text-3xl font-bold text-slate-900">知识枢纽</h1>
        <p className="mt-2 text-slate-600">
          主题卡片总览，对齐技术 Gene 形态；能力 IP 见右侧与下方分区。
        </p>
      </div>
      <HubHome sections={sections} moreLinks={moreLinks} />
    </>
  );
}
