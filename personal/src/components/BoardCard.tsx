import Link from "next/link";
import type { BoardWithProjects } from "@/lib/timeline";

export function BoardCard({ board }: { board: BoardWithProjects }) {
  const highlights = board.projects.filter((p) => p.highlight).slice(0, 2);
  const names = (highlights.length ? highlights : board.projects).slice(0, 3);
  const domainNames = board.domains.map((d) => d.name).slice(0, 4);

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">板块</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">
        <Link href={`/boards/${board.slug}`} className="hover:text-sky-800">
          {board.title}
        </Link>
      </h2>
      {board.summary ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{board.summary}</p> : null}
      {domainNames.length ? (
        <p className="mt-3 font-mono text-xs text-slate-400">{domainNames.join(" · ")}</p>
      ) : null}
      <p className="mt-2 font-mono text-xs text-slate-400">{board.projects.length} 个项目</p>
      {names.length ? (
        <ul className="mt-3 space-y-1 text-sm text-slate-600">
          {names.map((project) => (
            <li key={project.slug}>
              <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
                {project.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
