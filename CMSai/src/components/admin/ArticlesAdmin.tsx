import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { asRecord, str } from "@/lib/utils";

type DocRow = {
  id: string;
  title: string;
  slug: string;
  collection: string;
  status: string;
  updatedAt: string;
  frontmatter: unknown;
};

export function ArticlesAdmin({ seriesDocs, articleDocs }: { seriesDocs: DocRow[]; articleDocs: DocRow[] }) {
  const bySeries = new Map<string, DocRow[]>();
  for (const doc of articleDocs) {
    const series = str(asRecord(doc.frontmatter).series) || "_unset";
    const list = bySeries.get(series) || [];
    list.push(doc);
    bySeries.set(series, list);
  }
  for (const [, list] of bySeries) {
    list.sort((a, b) => {
      const pa = Number(asRecord(a.frontmatter).part ?? 0);
      const pb = Number(asRecord(b.frontmatter).part ?? 0);
      if (pa !== pb) return pa - pb;
      return a.slug.localeCompare(b.slug);
    });
  }

  const orderedSeries = [...seriesDocs].sort((a, b) => {
    const oa = Number(asRecord(a.frontmatter).order ?? 0);
    const ob = Number(asRecord(b.frontmatter).order ?? 0);
    if (oa !== ob) return oa - ob;
    return a.slug.localeCompare(b.slug);
  });

  const known = new Set(orderedSeries.map((s) => s.slug));
  const orphanKeys = [...bySeries.keys()].filter((k) => k !== "_unset" && !known.has(k));

  return (
    <div className="space-y-4">
      {orderedSeries.map((series) => {
        const posts = bySeries.get(series.slug) || [];
        const ips = Array.isArray(asRecord(series.frontmatter).tech_ips)
          ? (asRecord(series.frontmatter).tech_ips as unknown[]).map(String)
          : [];
        return (
          <section key={series.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link href={`/docs/${series.id}`} className="text-lg font-semibold hover:underline">
                  {series.title}
                </Link>
                <p className="font-mono text-xs text-[var(--muted)]">{series.slug}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={series.status === "PUBLISHED" ? "green" : "zinc"}>{series.status}</Badge>
                {ips.map((ip) => (
                  <Badge key={ip} tone="sky">
                    {ip}
                  </Badge>
                ))}
                <Link
                  className="text-xs text-[#2f5d3a] hover:underline"
                  href={`/docs/new?collection=articles`}
                >
                  + 篇目
                </Link>
              </div>
            </div>
            <ul className="space-y-2">
              {posts.length === 0 ? (
                <li className="text-sm text-[var(--muted)]">暂无篇目</li>
              ) : (
                posts.map((post) => {
                  const fm = asRecord(post.frontmatter);
                  return (
                    <li key={post.id} className="flex items-center justify-between gap-3 text-sm">
                      <Link href={`/docs/${post.id}`} className="hover:underline">
                        <span className="mr-2 text-[var(--muted)]">#{String(fm.part ?? "—")}</span>
                        {post.title}
                      </Link>
                      <span className="shrink-0 text-xs text-[var(--muted)]">
                        {post.status} · {str(fm.published_at) || post.updatedAt}
                      </span>
                    </li>
                  );
                })
              )}
            </ul>
          </section>
        );
      })}

      {orphanKeys.map((key) => (
        <section key={key} className="rounded-xl border border-amber-300/60 bg-[var(--card)] p-4">
          <p className="mb-2 text-sm font-medium text-amber-800">未登记系列：{key}</p>
          <ul className="space-y-2">
            {(bySeries.get(key) || []).map((post) => (
              <li key={post.id} className="text-sm">
                <Link href={`/docs/${post.id}`} className="hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {(bySeries.get("_unset") || []).length > 0 ? (
        <section className="rounded-xl border border-red-300/60 bg-[var(--card)] p-4">
          <p className="mb-2 text-sm font-medium text-red-800">缺少 series 的长文</p>
          <ul className="space-y-2">
            {(bySeries.get("_unset") || []).map((post) => (
              <li key={post.id} className="text-sm">
                <Link href={`/docs/${post.id}`} className="hover:underline">
                  {post.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {orderedSeries.length === 0 && articleDocs.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">尚无系列内容。先新建「系列」，再添加篇目。</p>
      ) : null}
    </div>
  );
}
