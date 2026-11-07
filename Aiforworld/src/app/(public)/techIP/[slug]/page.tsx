import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DetailView } from "@/components/web/DetailView";
import { getCatalogByGroup, getCatalogBySlug, GROUP_LABELS } from "@/lib/catalog";
import { listPostsByTechIp, listSeriesByTechIp } from "@/lib/articles";
import { readContent } from "@/lib/content";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const items = await getCatalogByGroup("tech-ip");
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = await getCatalogBySlug("tech-ip", slug);
  if (!item) return { title: "未找到" };
  return { title: item.title, description: item.summary };
}

export default async function TechIPDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = await getCatalogBySlug("tech-ip", slug);
  if (!item) notFound();

  const doc = await readContent("techIP", slug);
  if (!doc) notFound();

  const relatedSeries = await listSeriesByTechIp(slug);
  const relatedPosts = await listPostsByTechIp(slug);

  return (
    <>
      <DetailView
        title={doc.title}
        summary={doc.summary}
        body={doc.body}
        listHref="/techIP"
        listLabel={GROUP_LABELS["tech-ip"]}
      />
      {(relatedSeries.length > 0 || relatedPosts.length > 0) && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-8 lg:px-12">
          <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">内容索引</h2>
          {relatedSeries.length > 0 ? (
            <ul className="mt-4 space-y-3">
              {relatedSeries.map((series) => (
                <li key={series.slug}>
                  <Link href={`/articles/${series.slug}`} className="font-medium text-slate-900 hover:underline">
                    系列 · {series.title}
                  </Link>
                  <p className="text-sm text-slate-600">{series.summary}</p>
                </li>
              ))}
            </ul>
          ) : null}
          {relatedPosts.length > 0 ? (
            <ul className="mt-6 space-y-2 border-t border-slate-200 pt-6">
              {relatedPosts.map((post) => (
                <li key={`${post.series}-${post.slug}`}>
                  <Link
                    href={`/articles/${post.series}/${post.slug}`}
                    className="text-sm text-sky-800 hover:underline"
                  >
                    {post.seriesTitle} · {post.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-6 text-sm text-slate-500">
            <Link href={`/articles?ip=${slug}`} className="hover:underline">
              在内容页按此 IP 筛选 →
            </Link>
          </p>
        </section>
      )}
    </>
  );
}
