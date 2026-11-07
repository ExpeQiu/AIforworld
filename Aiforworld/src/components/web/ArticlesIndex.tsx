import Link from "next/link";
import type { ArticlePost } from "@/lib/articles";

type ArticleRow = ArticlePost & {
  seriesTitle: string;
};

type Props = {
  articles: ArticleRow[];
  techIpFilter?: string | null;
  techIpLabels: Record<string, string>;
};

function formatPublishedAt(value: string | null): string | null {
  if (!value) return null;
  const [y, m, d] = value.split("-");
  if (!y || !m || !d) return value;
  return `${y}.${m}.${d}`;
}

export function ArticlesIndex({ articles, techIpFilter, techIpLabels }: Props) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <nav className="text-sm text-slate-500" aria-label="面包屑">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <span>内容</span>
      </nav>
      <header className="mt-6">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Articles</p>
        <h1 className="mt-3 text-3xl font-bold text-slate-900">内容</h1>
        <p className="mt-2 text-slate-600">系列长文列表。按能力 IP 索引，先从 Personal Agent 写起。</p>
      </header>

      {techIpFilter ? (
        <p className="mt-6 text-sm text-slate-600">
          当前筛选 IP：
          <Link href={`/techIP/${techIpFilter}`} className="ml-1 font-medium text-sky-800 hover:underline">
            {techIpLabels[techIpFilter] ?? techIpFilter}
          </Link>
          <Link href="/articles" className="ml-3 text-slate-500 hover:underline">
            清除
          </Link>
        </p>
      ) : null}

      <ul className="mt-10 divide-y divide-slate-200 border-t border-slate-200">
        {articles.map((article) => {
          const ips = article.techIps;
          const published = formatPublishedAt(article.publishedAt);
          return (
            <li key={`${article.series}-${article.slug}`} className="py-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-xs text-slate-400">
                    <Link href={`/articles/${article.series}`} className="hover:underline">
                      {article.seriesTitle}
                    </Link>
                    {article.part > 0 ? ` · 第 ${article.part} 篇` : null}
                  </p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">
                    <Link
                      href={`/articles/${article.series}/${article.slug}`}
                      className="hover:underline"
                    >
                      {article.title}
                    </Link>
                  </h2>
                  {article.summary ? (
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{article.summary}</p>
                  ) : null}
                </div>

                <aside className="shrink-0 sm:w-44 sm:pt-1 sm:text-right">
                  {published ? (
                    <p className="font-mono text-xs text-slate-500">
                      <time dateTime={article.publishedAt ?? undefined}>{published}</time>
                    </p>
                  ) : null}
                  <p className="mt-1 font-mono text-xs text-slate-400">约 {article.readingMinutes} 分钟</p>
                  {ips.length > 0 ? (
                    <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 sm:justify-end">
                      {ips.map((ip) => (
                        <li key={ip}>
                          <Link href={`/techIP/${ip}`} className="text-xs text-sky-800 hover:underline">
                            {techIpLabels[ip] ?? ip}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </aside>
              </div>
            </li>
          );
        })}
      </ul>

      {articles.length === 0 ? (
        <p className="mt-12 text-slate-500">暂无长文。可在 content/articles/ 添加系列与正文。</p>
      ) : null}
    </div>
  );
}
