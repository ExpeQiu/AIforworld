import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { boardsForProject, domainForProject, getProject, listProjects } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { SkillChipList } from "@/components/SkillChip";
import { BoardChipList } from "@/components/BoardChip";
import { DimChipList } from "@/components/DimChip";
import { ProductChipList } from "@/components/ProductChip";
import { EvidenceList } from "@/components/EvidenceList";

export function generateStaticParams() {
  return listProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "项目" };
  return {
    title: project.title,
    description: project.summary || project.outcome,
    alternates: { canonical: `/projects/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const domain = domainForProject(project);

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <Link href="/timeline" className="hover:underline">
          经历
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
      {domain ? <p className="mt-2 font-mono text-xs uppercase tracking-wider text-slate-400">{domain.name}</p> : null}
      {project.contributionRole ? (
        <p className="mt-2 text-sm text-slate-500">本人职责：{project.contributionRole}</p>
      ) : null}
      {project.summary ? <p className="mt-3 text-lg text-slate-600">{project.summary}</p> : null}

      {project.deliverables.length ? (
        <section className="mt-8">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">交付物</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-700">
            {project.deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : null}
      {project.outcome ? (
        <section className="mt-8">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">结果</h2>
          <p className="mt-3 leading-relaxed text-slate-700">{project.outcome}</p>
        </section>
      ) : null}
      <EvidenceList items={project.evidence} />
      <div className="mt-8">{renderMarkdown(project.body)}</div>
      <section className="mt-10 border-t border-slate-200 pt-6">
        <h2 className="text-sm font-medium text-slate-500">相关领域、技能与产品</h2>
      <BoardChipList boards={boardsForProject(project)} />
      <DimChipList skills={project.resolvedSkills} />
      <ProductChipList products={project.resolvedProducts} />
      <SkillChipList skills={project.resolvedWiki} />
      </section>
      <div className="mt-8 flex flex-wrap gap-4 text-sm text-sky-800">
        <Link href="/#featured-cases" className="hover:underline">返回代表案例</Link>
        <Link href={`/stages/${project.stage}`} className="hover:underline">查看所属阶段的经历</Link>
      </div>
      {project.updatedAt ? (
        <p className="mt-10 font-mono text-[10px] uppercase tracking-wider text-slate-400">更新 {project.updatedAt}</p>
      ) : null}
    </article>
  );
}
