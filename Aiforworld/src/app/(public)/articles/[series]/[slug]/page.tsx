import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArticlePostView } from "@/components/web/ArticlePostView";
import { getCatalogByGroup } from "@/lib/catalog";
import { getPost, getSeries, listPosts, listSeries } from "@/lib/articles";

export const revalidate = 60;

type Props = { params: Promise<{ series: string; slug: string }> };

export async function generateStaticParams() {
  try {
    const seriesList = await listSeries();
    const params: Array<{ series: string; slug: string }> = [];
    for (const series of seriesList) {
      const posts = await listPosts(series.slug);
      for (const post of posts) {
        params.push({ series: series.slug, slug: post.slug });
      }
    }
    return params;
  } catch (err) {
    console.warn("[articles] generateStaticParams failed; ISR on demand", err);
    return [];
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { series: seriesSlug, slug } = await params;
  const post = await getPost(seriesSlug, slug);
  if (!post) return { title: "未找到" };
  return { title: post.title, description: post.summary };
}

export default async function ArticlePostPage({ params }: Props) {
  const { series: seriesSlug, slug } = await params;
  const series = await getSeries(seriesSlug);
  const post = await getPost(seriesSlug, slug);
  if (!series || !post) notFound();

  const posts = await listPosts(series.slug);
  const idx = posts.findIndex((p) => p.slug === post.slug);
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx >= 0 && idx < posts.length - 1 ? posts[idx + 1] : null;

  let techIpLabels: Record<string, string> = {};
  try {
    const techIps = await getCatalogByGroup("tech-ip");
    techIpLabels = Object.fromEntries(techIps.map((item) => [item.slug, item.title]));
  } catch (err) {
    console.warn("[articles] tech-ip labels unavailable", err);
  }

  return (
    <ArticlePostView
      series={series}
      post={post}
      prev={prev}
      next={next}
      techIpLabels={techIpLabels}
    />
  );
}
