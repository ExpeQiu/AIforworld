import type { Metadata } from "next";
import Link from "next/link";
import { listContent } from "@/lib/content";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "技术文档",
  description: "门户路由、catalog 与 content 目录约定等技术文档。",
};

export default async function DocsPage() {
  const docs = await listContent("docs");

  return (
    <article className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <header>
        <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <span>技术文档</span>
        </nav>
        <h1 className="text-3xl font-bold text-slate-900">技术文档</h1>
        <p className="mt-2 text-slate-600">门户路由、catalog 与 content 目录约定的统一入口</p>
      </header>

      <section className="mt-10" aria-labelledby="docs-list-title">
        <h2 id="docs-list-title" className="text-xl font-semibold text-slate-900">
          全部文档
        </h2>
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
