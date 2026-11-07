import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticleSeriesView } from "@/components/web/ArticleSeriesView";
import { getCatalogByGroup } from "@/lib/catalog";
import { getSeries, listPosts, listSeries } from "@/lib/articles";

export const revalidate = 60;

type Props = { params: Promise<{ series: string }> };

export async function generateStaticParams() {
  try {
    const series = await listSeries();
    return series.map((s) => ({ series: s.slug }));
  } catch (err) {
    console.warn("[articles] series generateStaticParams failed; ISR on demand", err);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { series: seriesSlug } = await params;
  const series = await getSeries(seriesSlug);
  if (!series) return { title: "未找到" };
  return { title: series.title, description: series.summary };
}

export default async function ArticleSeriesPage({ params }: Props) {
  const { series: seriesSlug } = await params;
  const series = await getSeries(seriesSlug);
  if (!series) notFound();

  const posts = await listPosts(series.slug);
  let techIpLabels: Record<string, string> = {};
  try {
    const techIps = await getCatalogByGroup("tech-ip");
    techIpLabels = Object.fromEntries(techIps.map((item) => [item.slug, item.title]));
  } catch (err) {
    console.warn("[articles] tech-ip labels unavailable", err);
  }

  return <ArticleSeriesView series={series} posts={posts} techIpLabels={techIpLabels} />;
}
