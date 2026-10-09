import Link from "next/link";
import type { Project } from "@/lib/timeline";

export function FeaturedCaseCard({ project }: { project: Project }) {
  const blurb = project.summary || project.outcome;
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 flex h-full flex-col">
      <p className="font-mono text-[10px] uppercase tracking-wider text-sky-700">代表案例</p>
      <h3 className="mt-2 text-xl font-semibold text-slate-900">
        <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
          {project.title}
        </Link>
      </h3>
      <p className="mt-1 font-mono text-xs text-slate-400">
        {project.period}
      </p>
      {project.contributionRole ? <p className="mt-3 text-sm font-medium text-slate-700">本人职责：{project.contributionRole}</p> : null}
      {blurb ? <p className="mt-3 text-sm leading-relaxed text-slate-600">{blurb}</p> : null}
      {project.deliverables.length ? (
        <div className="mt-4">
          <p className="text-xs font-medium text-slate-500">主要交付</p>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed text-slate-600">
            {project.deliverables.slice(0, 2).map((item) => <li key={item}>{item}</li>)}
          </ul>
          {project.deliverables.length > 2 ? <p className="mt-2 text-xs text-slate-500">共 {project.deliverables.length} 项交付，详情见案例</p> : null}
        </div>
      ) : null}
      <p className="mt-auto pt-5">
        <Link href={`/projects/${project.slug}`} className="font-mono text-xs text-sky-800 hover:underline">
          查看案例与相关资料
        </Link>
      </p>
    </article>
  );
}
