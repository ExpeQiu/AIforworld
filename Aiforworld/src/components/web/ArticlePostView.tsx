import Image from "next/image";
import Link from "next/link";
import type { ArticlePost, ArticleSeries } from "@/lib/articles";
import { MarkdownBody } from "@/components/web/MarkdownBody";

type Props = {
  series: ArticleSeries;
  post: ArticlePost;
  prev: ArticlePost | null;
  next: ArticlePost | null;
  techIpLabels: Record<string, string>;
};

export function ArticlePostView({ series, post, prev, next, techIpLabels }: Props) {
  const ips = post.techIps.length ? post.techIps : series.techIps;
  const dek = post.subtitle || post.summary;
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
        {dek ? <p className="mt-3 text-lg text-slate-600">{dek}</p> : null}
        {post.image ? (
          <div className="relative mt-6 aspect-[16/9] w-full overflow-hidden rounded-md border border-slate-200 bg-slate-100">
            <Image
              src={post.image}
              alt={post.title}
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority
            />
          </div>
        ) : null}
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
      <MarkdownBody source={post.body} className="prose-slate mt-8" />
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
