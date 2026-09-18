import Link from "next/link";
import type { ProductNode } from "@/lib/timeline";
import { lineLabel, stanceLabel, LINE_TONE } from "@/lib/labels";
import { renderMarkdown } from "@/lib/markdown";
import { DimChipList } from "@/components/DimChip";
import { SkillChipList } from "@/components/SkillChip";
import { ProductChip } from "@/components/ProductChip";
import { ProjectCard } from "@/components/ProjectCard";
import { cn } from "@/lib/utils";

export function ProductTemplate({ node }: { node: ProductNode }) {
  const { product, skills, projects, related } = node;
  const tone = LINE_TONE[product.line];

  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href="/products" className="hover:underline">
          产品
        </Link>
        {" / "}
        <span>{lineLabel(product.line)}</span>
        {" / "}
        <span>{product.title}</span>
      </nav>

      <header className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
        <span className={cn("absolute inset-y-0 left-0 w-1.5", tone.bar)} aria-hidden />
        <div className="px-6 py-8 pl-8 sm:px-10 sm:pl-12">
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider", tone.badge)}>
              {lineLabel(product.line)}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-600">
              {stanceLabel(product.stance)}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{product.vendor}</span>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">{product.title}</h1>
          {product.summary ? <p className="mt-3 max-w-2xl text-lg text-slate-600">{product.summary}</p> : null}
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">时间</dt>
              <dd className="mt-1 text-sm text-slate-800">{product.period || "—"}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">角色</dt>
              <dd className="mt-1 text-sm text-slate-800">{product.role || "—"}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">服务对象</dt>
              <dd className="mt-1 text-sm text-slate-800">{product.audience || "—"}</dd>
            </div>
          </dl>
        </div>
      </header>

      <section className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-mono text-[10px] uppercase tracking-wider text-slate-400">产品边界</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-700">{product.boundary || "待补边界。"}</p>
        </div>
        <div className={cn("rounded-xl border border-slate-200 p-5", tone.soft)}>
          <h2 className="font-mono text-[10px] uppercase tracking-wider text-slate-500">我的一段</h2>
          <p className="mt-3 text-sm leading-relaxed">{product.contribution || "待补职责切片。"}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-mono text-[10px] uppercase tracking-wider text-slate-400">证据</h2>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{projects.length}</p>
          <p className="mt-1 text-sm text-slate-600">个挂接项目，证明做成了哪一段。</p>
        </div>
      </section>

      {product.modules.length ? (
        <section className="mt-10">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">我碰到的模块</h2>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {product.modules.map((module) => (
              <li key={module} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800">
                {module}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {related.length ? (
        <section className="mt-10">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">产品链</h2>
          <ol className="mt-4 flex flex-wrap items-center gap-2">
            <li>
              <span className={cn("inline-flex rounded-full px-3 py-1 font-mono text-xs", tone.badge)}>{product.title}</span>
            </li>
            {related.map((item) => (
              <li key={item.slug} className="flex items-center gap-2">
                <span className="text-slate-300" aria-hidden>
                  →
                </span>
                <ProductChip product={item} />
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      <div className="mt-4">
        <DimChipList skills={skills} />
        <SkillChipList skills={product.resolvedWiki} />
      </div>

      {product.body ? (
        <section className="mt-10 max-w-3xl">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">补充</h2>
          <div className="mt-2">{renderMarkdown(product.body)}</div>
        </section>
      ) : null}

      <section className="mt-12 space-y-4">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">关联项目 {projects.length}</h2>
        {projects.length ? (
          projects.map((project) => <ProjectCard key={project.slug} project={project} compact />)
        ) : (
          <p className="text-sm text-slate-500">暂无挂接项目。</p>
        )}
      </section>
    </article>
  );
}
