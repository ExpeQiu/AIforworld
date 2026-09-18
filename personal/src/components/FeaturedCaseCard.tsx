import Link from "next/link";
import type { Project } from "@/lib/timeline";

export function FeaturedCaseCard({ project }: { project: Project }) {
  const blurb = project.outcome || project.summary;
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-sky-700">代表案例</p>
      <h3 className="mt-2 text-xl font-semibold text-slate-900">
        <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
          {project.title}
        </Link>
      </h3>
      <p className="mt-1 font-mono text-xs text-slate-400">
        {project.period}
        {project.contributionRole ? ` · ${project.contributionRole}` : ""}
      </p>
      {blurb ? <p className="mt-3 text-sm leading-relaxed text-slate-600">{blurb}</p> : null}
      <p className="mt-4">
        <Link href={`/projects/${project.slug}`} className="font-mono text-xs text-sky-800 hover:underline">
          查看职责与证据
        </Link>
      </p>
    </article>
  );
}
