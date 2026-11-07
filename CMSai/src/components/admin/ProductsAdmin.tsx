import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { asRecord, str } from "@/lib/utils";
import type { ResumeDocRow } from "@/components/admin/ResumeOrderedAdmin";

const LINE_ORDER = ["self", "sap", "scrm"] as const;
const LINE_LABEL: Record<string, string> = {
  self: "自研",
  sap: "SAP",
  scrm: "SCRM",
};

/** 产品按 line 分组 */
export function ProductsAdmin({ docs }: { docs: ResumeDocRow[] }) {
  const byLine = new Map<string, ResumeDocRow[]>();
  for (const doc of docs) {
    const line = str(asRecord(doc.frontmatter).line) || "_unset";
    const list = byLine.get(line) || [];
    list.push(doc);
    byLine.set(line, list);
  }
  for (const [, list] of byLine) {
    list.sort((a, b) => {
      const oa = Number(asRecord(a.frontmatter).order ?? 0);
      const ob = Number(asRecord(b.frontmatter).order ?? 0);
      if (oa !== ob) return oa - ob;
      return a.slug.localeCompare(b.slug);
    });
  }

  const keys = [
    ...LINE_ORDER.filter((k) => byLine.has(k)),
    ...[...byLine.keys()].filter((k) => !(LINE_ORDER as readonly string[]).includes(k)),
  ];

  if (docs.length === 0) {
    return <p className="text-sm text-[var(--muted)]">尚无产品。按 line（自研 / SAP / SCRM）新建。</p>;
  }

  return (
    <div className="space-y-4">
      {keys.map((line) => {
        const items = byLine.get(line) || [];
        return (
          <section key={line} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">{LINE_LABEL[line] || line}</h3>
              <Link
                className="text-xs text-[#2f5d3a] hover:underline"
                href={`/docs/new?collection=products`}
              >
                + 产品
              </Link>
            </div>
            <ul className="space-y-2">
              {items.map((doc) => {
                const fm = asRecord(doc.frontmatter);
                return (
                  <li key={doc.id} className="flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <Link href={`/docs/${doc.id}`} className="font-medium hover:underline">
                        {doc.title}
                      </Link>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {str(fm.stance)} · {str(fm.vendor)} · {str(fm.period)}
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
          </section>
        );
      })}
    </div>
  );
}
