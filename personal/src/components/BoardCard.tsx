import Link from "next/link";
import { projectsListedOnBoard, type BoardWithProjects } from "@/lib/timeline";
import { productPublicHref } from "@/lib/product-origin";

export function BoardCard({ board }: { board: BoardWithProjects }) {
  const listed = projectsListedOnBoard(board, board.projects);
  const visible = listed.filter((project) => project.home);
  const subskills = listed.filter((project) => !project.home);
  const highlights = visible.filter((p) => p.highlight).slice(0, 2);
  const names = (highlights.length ? highlights : visible).slice(0, 3);
  const domains = board.domains.filter((d) => d.card).slice(0, 6);
  const products = [...new Map(visible.flatMap((project) => project.resolvedProducts).map((product) => [product.slug, product])).values()];

  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5">
      <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">领域</p>
      <h2 className="mt-2 text-xl font-semibold text-slate-900">
        <Link href={`/boards/${board.slug}`} className="hover:text-sky-800">
          {board.title}
        </Link>
      </h2>
      {board.summary ? <p className="mt-2 text-sm leading-relaxed text-slate-600">{board.summary}</p> : null}
      {domains.length ? (
        <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-slate-400">
          {domains.map((domain) => (
            <span key={domain.key} className="inline-flex items-center gap-1">
              {domain.name}
              {domain.tags.map((tag) => (
                <span key={tag} className="rounded bg-sky-50 px-1 text-[10px] tracking-normal text-sky-800">
                  {tag}
                </span>
              ))}
            </span>
          ))}
        </p>
      ) : null}
      {products.length ? (
        <p className="mt-3 text-sm text-slate-600">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">产品 </span>
          {products.map((product, index) => (
            <span key={product.slug}>
              {index > 0 ? " · " : null}
              <a href={productPublicHref(product.slug)} className="hover:text-sky-800">
                {product.title}
              </a>
            </span>
          ))}
        </p>
      ) : null}
      {subskills.length ? (
        <p className="mt-3 text-sm text-slate-600">
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">子能力 </span>
          {subskills.map((project, index) => (
            <span key={project.slug}>
              {index > 0 ? " · " : null}
              <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
                {project.title}
              </Link>
            </span>
          ))}
        </p>
      ) : null}
      <p className="mt-2 font-mono text-xs text-slate-400">{visible.length} 个项目</p>
      {names.length ? (
        <ul className="mt-3 space-y-1 text-sm text-slate-600">
          {names.map((project) => (
            <li key={project.slug}>
              <Link href={`/projects/${project.slug}`} className="hover:text-sky-800">
                {project.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </article>
  );
}
