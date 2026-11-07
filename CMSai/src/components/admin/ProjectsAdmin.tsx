import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { asRecord, str } from "@/lib/utils";
import type { ResumeDocRow } from "@/components/admin/ResumeOrderedAdmin";

/** 板块 + 项目：boards 下挂 projects（靠 frontmatter.boards） */
export function ProjectsAdmin({
  boardDocs,
  projectDocs,
}: {
  boardDocs: ResumeDocRow[];
  projectDocs: ResumeDocRow[];
}) {
  const byBoard = new Map<string, ResumeDocRow[]>();
  for (const doc of projectDocs) {
    const boards = asRecord(doc.frontmatter).boards;
    const keys =
      Array.isArray(boards) && boards.length
        ? boards.map(String)
        : ["_unset"];
    for (const key of keys) {
      const list = byBoard.get(key) || [];
      list.push(doc);
      byBoard.set(key, list);
    }
  }
  for (const [, list] of byBoard) {
    list.sort((a, b) => {
      const ha = asRecord(a.frontmatter).highlight === true ? 0 : 1;
      const hb = asRecord(b.frontmatter).highlight === true ? 0 : 1;
      if (ha !== hb) return ha - hb;
      const fa = Number(asRecord(a.frontmatter).featured_order ?? 999);
      const fb = Number(asRecord(b.frontmatter).featured_order ?? 999);
      if (fa !== fb) return fa - fb;
      return a.slug.localeCompare(b.slug);
    });
  }

  const orderedBoards = [...boardDocs].sort((a, b) => {
    const oa = Number(asRecord(a.frontmatter).order ?? 0);
    const ob = Number(asRecord(b.frontmatter).order ?? 0);
    if (oa !== ob) return oa - ob;
    return a.slug.localeCompare(b.slug);
  });
  const known = new Set(orderedBoards.map((b) => b.slug));
  const orphanKeys = [...byBoard.keys()].filter((k) => k !== "_unset" && !known.has(k));

  return (
    <div className="space-y-4">
      {orderedBoards.map((board) => {
        const projects = byBoard.get(board.slug) || [];
        const short = str(asRecord(board.frontmatter).short);
        return (
          <section key={board.id} className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <Link href={`/docs/${board.id}`} className="text-lg font-semibold hover:underline">
                  {board.title}
                </Link>
                <p className="font-mono text-xs text-[var(--muted)]">
                  {board.slug}
                  {short ? ` · ${short}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={board.status === "PUBLISHED" ? "green" : "zinc"}>{board.status}</Badge>
                <Link
                  className="text-xs text-[#2f5d3a] hover:underline"
                  href={`/docs/new?collection=projects`}
                >
                  + 项目
                </Link>
              </div>
            </div>
            <ul className="space-y-2">
              {projects.length === 0 ? (
                <li className="text-sm text-[var(--muted)]">暂无项目</li>
              ) : (
                projects.map((doc) => {
                  const fm = asRecord(doc.frontmatter);
                  return (
                    <li key={doc.id} className="flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0">
                        <Link href={`/docs/${doc.id}`} className="hover:underline">
                          {fm.highlight === true ? (
                            <span className="mr-1 text-[var(--accent)]">★</span>
                          ) : null}
                          {doc.title}
                        </Link>
                        <p className="truncate text-xs text-[var(--muted)]">
                          {str(fm.period)} · {str(fm.domain)} · stage:{str(fm.stage)}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-[var(--muted)]">
                        {doc.status} · {doc.updatedAt}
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
          <p className="mb-2 text-sm font-medium text-amber-800">未登记板块：{key}</p>
          <ul className="space-y-2">
            {(byBoard.get(key) || []).map((doc) => (
              <li key={doc.id} className="text-sm">
                <Link href={`/docs/${doc.id}`} className="hover:underline">
                  {doc.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {(byBoard.get("_unset") || []).length > 0 ? (
        <section className="rounded-xl border border-red-300/60 bg-[var(--card)] p-4">
          <p className="mb-2 text-sm font-medium text-red-800">缺少 boards 的项目</p>
          <ul className="space-y-2">
            {(byBoard.get("_unset") || []).map((doc) => (
              <li key={doc.id} className="text-sm">
                <Link href={`/docs/${doc.id}`} className="hover:underline">
                  {doc.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {orderedBoards.length === 0 && projectDocs.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">尚无板块与项目。先新建「板块」，再挂项目。</p>
      ) : null}
    </div>
  );
}
