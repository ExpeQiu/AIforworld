import Link from "next/link";
import { notFound } from "next/navigation";
import { boardsForProject, getProject, listProjects } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { SkillChipList } from "@/components/SkillChip";
import { BoardChipList } from "@/components/BoardChip";

export function generateStaticParams() {
  return listProjects().map((p) => ({ slug: p.slug }));
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">
          时间轴
        </Link>
        {" / "}
        <Link href={`/stages/${project.stage}`} className="hover:underline">
          阶段
        </Link>
        {" / "}
        <span>{project.title}</span>
      </nav>
      <p className="font-mono text-xs text-slate-400">{project.period}</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">{project.title}</h1>
      {project.summary ? <p className="mt-3 text-lg text-slate-600">{project.summary}</p> : null}
      <BoardChipList boards={boardsForProject(project)} />
      <SkillChipList skills={project.resolvedSkills} />
      <div className="mt-8">{renderMarkdown(project.body)}</div>
    </article>
  );
}
