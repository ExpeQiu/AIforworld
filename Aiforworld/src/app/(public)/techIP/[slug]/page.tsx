import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailView } from "@/components/web/DetailView";
import { getCatalogByGroup, getCatalogBySlug, GROUP_LABELS } from "@/lib/catalog";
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

  return (
    <DetailView
      title={doc?.title || item.title}
      summary={doc?.summary || item.summary}
      body={doc?.body || item.summary}
      listHref="/techIP"
      listLabel={GROUP_LABELS["tech-ip"]}
    />
  );
}
