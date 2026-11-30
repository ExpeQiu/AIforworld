import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listContent, readContent } from "@/lib/content";
import { DetailView } from "@/components/web/DetailView";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const items = await listContent("docs");
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const doc = await readContent("docs", slug);
  if (!doc) return { title: "未找到" };
  return { title: doc.title, description: doc.summary };
}

export default async function DocsDetailPage({ params }: Props) {
  const { slug } = await params;
  const doc = await readContent("docs", slug);
  if (!doc) notFound();

  return (
    <>
      <DetailView
        title={doc.title}
        summary={doc.summary}
        body={doc.body}
        listHref="/docs"
        listLabel="技术文档"
      />
      <div className="mx-auto max-w-7xl px-4 pb-12 sm:px-8 lg:px-12">
        <Link href="/docs" className="text-sm text-sky-700 hover:underline">
          ← 返回技术文档
        </Link>
      </div>
    </>
  );
}
