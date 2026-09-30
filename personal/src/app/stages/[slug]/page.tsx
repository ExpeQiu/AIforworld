import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPeriod, getStage, getTimeline } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { ProjectCard } from "@/components/ProjectCard";

export function generateStaticParams() {
  return getTimeline().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const stage = getStage(slug);
  if (!stage) return { title: "阶段" };
  return {
    title: stage.title,
    description: `${stage.org} · ${stage.role}`,
    alternates: { canonical: `/stages/${stage.slug}` },
  };
}

export default async function StagePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const stage = getTimeline().find((s) => s.slug === slug);
  if (!stage) notFound();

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
        <span>{stage.title}</span>
      </nav>
      <p className="font-mono text-xs text-slate-400">
        {formatPeriod(stage.period_start, stage.period_end)}
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">{stage.title}</h1>
      <p className="mt-2 text-sm text-slate-500">
        {stage.org} · {stage.role}
      </p>
      <div className="mt-6">{renderMarkdown(stage.body)}</div>
      <section className="mt-10 space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">重点项目</h2>
        {stage.projects.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </section>
    </article>
  );
}
