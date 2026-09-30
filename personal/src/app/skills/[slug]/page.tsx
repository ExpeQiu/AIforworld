import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getSkillWithLinks, listProducts, listSkillNodes } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { BoardChipList } from "@/components/BoardChip";
import { ProductChip } from "@/components/ProductChip";

export function generateStaticParams() {
  return listSkillNodes().map((n) => ({ slug: n.skill.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const node = getSkillWithLinks(slug);
  if (!node) return { title: "技能" };
  return {
    title: node.skill.title,
    description: node.skill.summary,
    alternates: { canonical: `/skills/${node.skill.slug}` },
  };
}

export default async function SkillPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const node = getSkillWithLinks(slug);
  if (!node) notFound();
  const productMap = new Map(listProducts().map((p) => [p.slug, p]));

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-8">
      <nav className="mb-4 text-sm text-slate-500">
        <Link href="/skills" className="hover:underline">
          技能
        </Link>
        {" / "}
        <span>{node.skill.title}</span>
      </nav>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo-500">一人公司能力</p>
      <h1 className="mt-2 text-3xl font-semibold text-slate-900">{node.skill.title}</h1>
      {node.skill.summary ? <p className="mt-3 text-lg text-slate-600">{node.skill.summary}</p> : null}
      <BoardChipList boards={node.boards} />
      <div className="mt-8">{renderMarkdown(node.skill.body)}</div>
      {node.products.length ? (
        <section className="mt-10">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">关联产品</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {node.products.map((item) => {
              const product = productMap.get(item.slug);
              return product ? (
                <li key={item.slug}>
                  <ProductChip product={product} />
                </li>
              ) : null;
            })}
          </ul>
        </section>
      ) : null}
      <section className="mt-10">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">关联项目 {node.projects.length}</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {node.projects.map((project) => (
            <li key={project.slug}>
              <Link href={`/projects/${project.slug}`} className="text-sky-800 hover:underline">
                {project.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
