import Link from "next/link";
import type { Project } from "@/lib/timeline";
import { boardsForProject, domainForProject } from "@/lib/timeline";
import { SkillChipList } from "@/components/SkillChip";
import { BoardChipList } from "@/components/BoardChip";
import { DimChipList } from "@/components/DimChip";
import { ProductChipList } from "@/components/ProductChip";

export function ProjectCard({ project, compact = false }: { project: Project; compact?: boolean }) {
  const boards = compact ? [] : boardsForProject(project);
  const domain = domainForProject(project);
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold text-slate-900">
          <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
            {project.title}
          </Link>
        </h3>
        <p className="font-mono text-xs text-slate-400">{project.period}</p>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {project.highlight ? (
          <p className="font-mono text-[10px] uppercase tracking-wider text-sky-700">重点项目</p>
        ) : null}
        {domain ? <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{domain.name}</p> : null}
      </div>
      {project.summary ? <p className="mt-2 text-sm text-slate-600">{project.summary}</p> : null}
      {compact ? null : (
        <>
          <BoardChipList boards={boards} />
          <DimChipList skills={project.resolvedSkills} />
          <ProductChipList products={project.resolvedProducts} />
          <SkillChipList skills={project.resolvedWiki} />
        </>
      )}
    </article>
  );
}
