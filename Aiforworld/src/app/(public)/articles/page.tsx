import type { Metadata } from "next";
import { ArticlesIndex } from "@/components/web/ArticlesIndex";
import { getCatalogByGroup } from "@/lib/catalog";
import { listPosts, listPostsByTechIp, listSeries } from "@/lib/articles";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "内容",
  description: "Aiforworld 系列长文，按能力 IP 索引。",
};

type Props = { searchParams: Promise<{ ip?: string }> };

export default async function ArticlesPage({ searchParams }: Props) {
  const { ip } = await searchParams;
  const techIpFilter = ip?.trim() || null;

  let articles: Array<{
    slug: string;
    series: string;
    title: string;
    summary: string;
    part: number;
    techIps: string[];
    body: string;
    seriesTitle: string;
  }> = [];

  if (techIpFilter) {
    articles = await listPostsByTechIp(techIpFilter);
  } else {
    const seriesList = await listSeries();
    for (const series of seriesList) {
      const posts = await listPosts(series.slug);
      for (const post of posts) {
        articles.push({
          ...post,
          techIps: post.techIps.length ? post.techIps : series.techIps,
          seriesTitle: series.title,
        });
      }
    }
    articles.sort(
      (a, b) =>
        a.series.localeCompare(b.series) ||
        a.part - b.part ||
        a.title.localeCompare(b.title, "zh")
    );
  }

  let techIpLabels: Record<string, string> = {};
  try {
    const techIps = await getCatalogByGroup("tech-ip");
    techIpLabels = Object.fromEntries(techIps.map((item) => [item.slug, item.title]));
  } catch (err) {
    console.warn("[articles] tech-ip labels unavailable", err);
  }

  return (
    <ArticlesIndex
      articles={articles}
      techIpFilter={techIpFilter}
      techIpLabels={techIpLabels}
    />
  );
}
