import type { Metadata } from "next";
import Link from "next/link";
import { listContent } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "创意中心",
  description: "品牌视觉素材、演示与技术文档的统一入口。",
};

export default async function MediaPage() {
  const [mediaItems, docs] = await Promise.all([listContent("media"), listContent("docs")]);

  return (
    <article className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <header>
        <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <span>创意中心</span>
        </nav>
        <h1 className="text-3xl font-bold text-slate-900">创意中心</h1>
        <p className="mt-2 text-slate-600">品牌视觉素材、演示视频与技术文档的统一发布入口</p>
      </header>

      <section className="mt-10" aria-labelledby="media-section-title">
        <h2 id="media-section-title" className="text-xl font-semibold text-slate-900">
          图片与视频
        </h2>
        {mediaItems.length === 0 ? (
          <p className="mt-4 text-slate-500">暂无素材</p>
        ) : (
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mediaItems.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/media/${item.slug}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-white"
                >
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  {item.summary && <p className="mt-1 text-sm text-slate-600">{item.summary}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12" id="docs" aria-labelledby="docs-section-title">
        <h2 id="docs-section-title" className="text-xl font-semibold text-slate-900">
          技术文档
        </h2>
        <p className="mt-1 text-sm text-slate-600">按分类浏览技术文档</p>
        {docs.length === 0 ? (
          <p className="mt-4 text-slate-500">暂无文档，请稍后查看。</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {docs.map((doc) => (
              <li key={doc.slug}>
                <Link
                  href={`/docs/${doc.slug}`}
                  className="block rounded-lg border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-white"
                >
                  <h3 className="font-semibold text-slate-900">{doc.title}</h3>
                  {doc.summary && <p className="mt-1 text-sm text-slate-600">{doc.summary}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  );
}
