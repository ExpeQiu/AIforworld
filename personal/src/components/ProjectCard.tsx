import Link from "next/link";
import type { Project } from "@/lib/timeline";
import { boardsForProject } from "@/lib/timeline";
import { SkillChipList } from "@/components/SkillChip";
import { BoardChipList } from "@/components/BoardChip";

export function ProjectCard({ project }: { project: Project }) {
  const boards = boardsForProject(project);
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
      {project.highlight ? (
        <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-sky-700">重点项目</p>
      ) : null}
      {project.summary ? <p className="mt-2 text-sm text-slate-600">{project.summary}</p> : null}
      <BoardChipList boards={boards} />
      <SkillChipList skills={project.resolvedSkills} />
    </article>
  );
}
