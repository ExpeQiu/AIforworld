import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoardWithProjects, groupProjectsByDomain, listBoards } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { ProjectCard } from "@/components/ProjectCard";

export function generateStaticParams() {
  return listBoards().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const board = getBoardWithProjects(slug);
  if (!board) return { title: "板块" };
  return {
    title: board.title,
    description: board.summary,
    alternates: { canonical: `/boards/${board.slug}` },
  };
}

export default async function BoardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const board = getBoardWithProjects(slug);
  if (!board) notFound();

  const groups = groupProjectsByDomain(board, board.projects);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <span>{board.title}</span>
      </nav>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Board</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">{board.title}</h1>
      {board.summary ? <p className="mt-3 max-w-2xl text-lg text-slate-600">{board.summary}</p> : null}
      <div className="mt-6 max-w-2xl">{renderMarkdown(board.body)}</div>
      {groups.map((group) => (
        <section key={group.domain.key} className="mt-10 space-y-4">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">
            {group.domain.name} {group.projects.length}
          </h2>
          {group.projects
            .slice()
            .sort((a, b) => Number(b.highlight) - Number(a.highlight))
            .map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
        </section>
      ))}
    </div>
  );
}
