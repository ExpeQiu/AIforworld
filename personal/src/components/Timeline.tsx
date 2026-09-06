import Link from "next/link";
import type { StageWithProjects } from "@/lib/timeline";
import { formatPeriod } from "@/lib/timeline";
import { ProjectCard } from "@/components/ProjectCard";

export function Timeline({ stages }: { stages: StageWithProjects[] }) {
  return (
    <ol className="relative space-y-12 border-l border-slate-200 pl-8">
      {stages.map((stage) => (
        <li key={stage.slug} className="relative">
          <span
            className="absolute -left-[37px] top-1.5 h-3 w-3 rounded-full border-2 border-sky-600 bg-white"
            aria-hidden
          />
          <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
            {formatPeriod(stage.period_start, stage.period_end)}
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-slate-900">
            <Link href={`/stages/${stage.slug}`} className="hover:text-sky-800">
              {stage.title}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {stage.org} · {stage.role}
          </p>
          {stage.body ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600">{stage.body}</p> : null}
          <div className="mt-5 grid gap-4">
            {stage.projects.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
        </li>
      ))}
    </ol>
  );
}
