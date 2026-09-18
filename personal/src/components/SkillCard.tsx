import Link from "next/link";

export function SkillCard({
  skill,
  projectCount,
  productCount,
}: {
  skill: { title: string; slug: string; summary: string };
  projectCount: number;
  productCount: number;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-indigo-500">一人公司</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">
        <Link href={`/skills/${skill.slug}`} className="hover:text-indigo-800">
          {skill.title}
        </Link>
      </h2>
      {skill.summary ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{skill.summary}</p> : null}
      <p className="mt-3 font-mono text-xs text-slate-400">
        {projectCount} 个项目 · {productCount} 个产品
      </p>
    </article>
  );
}
