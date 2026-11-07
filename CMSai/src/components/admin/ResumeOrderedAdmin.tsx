import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { asRecord, str } from "@/lib/utils";

export type ResumeDocRow = {
  id: string;
  title: string;
  slug: string;
  collection: string;
  status: string;
  updatedAt: string;
  frontmatter: unknown;
};

/** stages / skills：按 order 列表 */
export function ResumeOrderedAdmin({
  docs,
  emptyHint,
  meta,
}: {
  docs: ResumeDocRow[];
  emptyHint: string;
  meta?: (fm: Record<string, unknown>) => string;
}) {
  const ordered = [...docs].sort((a, b) => {
    const oa = Number(asRecord(a.frontmatter).order ?? 0);
    const ob = Number(asRecord(b.frontmatter).order ?? 0);
    if (oa !== ob) return oa - ob;
    return a.slug.localeCompare(b.slug);
  });

  if (ordered.length === 0) {
    return <p className="text-sm text-[var(--muted)]">{emptyHint}</p>;
  }

  return (
    <ul className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
      {ordered.map((doc) => {
        const fm = asRecord(doc.frontmatter);
        const detail = meta?.(fm) || "";
        return (
          <li key={doc.id} className="flex items-center justify-between gap-3 text-sm">
            <div className="min-w-0">
              <Link href={`/docs/${doc.id}`} className="font-medium hover:underline">
                <span className="mr-2 text-[var(--muted)]">#{str(fm.order, "—")}</span>
                {doc.title}
              </Link>
              <p className="truncate font-mono text-xs text-[var(--muted)]">
                {doc.slug}
                {detail ? ` · ${detail}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge tone={doc.status === "PUBLISHED" ? "green" : "zinc"}>{doc.status}</Badge>
              <span className="text-xs text-[var(--muted)]">{doc.updatedAt}</span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
