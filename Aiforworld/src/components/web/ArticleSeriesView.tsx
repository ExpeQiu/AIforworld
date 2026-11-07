import Link from "next/link";
import type { ArticlePost, ArticleSeries } from "@/lib/articles";

type Props = {
  series: ArticleSeries;
  posts: ArticlePost[];
  techIpLabels: Record<string, string>;
};

export function ArticleSeriesView({ series, posts, techIpLabels }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <Link href="/articles" className="hover:underline">
          内容
        </Link>
        {" / "}
        <span>{series.title}</span>
      </nav>
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Series</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">{series.title}</h1>
        <p className="mt-3 text-lg text-slate-600">{series.summary}</p>
        <ul className="mt-4 flex flex-wrap gap-3">
          {series.techIps.map((ip) => (
            <li key={ip}>
              <Link href={`/techIP/${ip}`} className="text-sm text-sky-800 hover:underline">
                IP · {techIpLabels[ip] ?? ip}
              </Link>
            </li>
          ))}
        </ul>
      </header>

      {series.body ? (
        <div className="prose-slate mt-8 space-y-4 text-slate-700 leading-relaxed">
          {series.body.split(/\n\n+/).map((block, idx) => (
            <p key={idx}>{block}</p>
          ))}
        </div>
      ) : null}

      <section className="mt-12">
        <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">目录</h2>
        <ol className="mt-6 space-y-4">
          {posts.map((post) => (
            <li key={post.slug} className="border-t border-slate-200 pt-4">
              <p className="font-mono text-xs text-slate-400">第 {post.part} 篇</p>
              <Link
                href={`/articles/${series.slug}/${post.slug}`}
                className="mt-1 block text-lg font-semibold text-slate-900 hover:underline"
              >
                {post.title}
              </Link>
              <p className="mt-1 text-sm text-slate-600">{post.summary}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
