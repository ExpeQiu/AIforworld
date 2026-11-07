import Link from "next/link";
import type { ArticlePost, ArticleSeries } from "@/lib/articles";

type Props = {
  series: ArticleSeries;
  post: ArticlePost;
  prev: ArticlePost | null;
  next: ArticlePost | null;
  techIpLabels: Record<string, string>;
};

function renderBody(body: string) {
  return body
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("## ")) {
        return (
          <h2 key={idx} className="mt-8 text-xl font-semibold text-slate-900">
            {block.replace(/^##\s+/, "")}
          </h2>
        );
      }
      if (block.startsWith("- ")) {
        const items = block.split(/\n/).filter((l) => l.startsWith("- "));
        return (
          <ul key={idx} className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
            {items.map((item, i) => (
              <li key={i}>{item.replace(/^-\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      // lightweight markdown link [text](/path)
      const parts = block.split(/(\[[^\]]+\]\([^)]+\))/g);
      return (
        <p key={idx} className="mt-4 leading-relaxed text-slate-700">
          {parts.map((part, i) => {
            const m = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
            if (!m) return <span key={i}>{part}</span>;
            return (
              <Link key={i} href={m[2]} className="text-sky-800 hover:underline">
                {m[1]}
              </Link>
            );
          })}
        </p>
      );
    });
}

export function ArticlePostView({ series, post, prev, next, techIpLabels }: Props) {
  const ips = post.techIps.length ? post.techIps : series.techIps;
  return (
    <article className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <Link href="/articles" className="hover:underline">
          内容
        </Link>
        {" / "}
        <Link href={`/articles/${series.slug}`} className="hover:underline">
          {series.title}
        </Link>
        {" / "}
        <span>{post.title}</span>
      </nav>
      <header>
        <p className="font-mono text-xs text-slate-400">
          {series.title} · 第 {post.part} 篇
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">{post.title}</h1>
        {post.summary ? <p className="mt-3 text-lg text-slate-600">{post.summary}</p> : null}
        <ul className="mt-4 flex flex-wrap gap-3">
          {ips.map((ip) => (
            <li key={ip}>
              <Link href={`/techIP/${ip}`} className="text-sm text-sky-800 hover:underline">
                IP · {techIpLabels[ip] ?? ip}
              </Link>
            </li>
          ))}
        </ul>
      </header>
      <div className="prose-slate mt-8">{renderBody(post.body)}</div>
      <nav className="mt-14 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-2" aria-label="上下篇">
        {prev ? (
          <Link href={`/articles/${series.slug}/${prev.slug}`} className="text-sm text-slate-700 hover:underline">
            ← 上一篇：{prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/articles/${series.slug}/${next.slug}`}
            className="text-sm text-slate-700 hover:underline sm:text-right"
          >
            下一篇：{next.title} →
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
