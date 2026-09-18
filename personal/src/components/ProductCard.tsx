import Link from "next/link";
import { lineLabel, stanceLabel, LINE_TONE, type ProductLine, type ProductStance } from "@/lib/labels";
import { cn } from "@/lib/utils";

type ProductCardData = {
  title: string;
  slug: string;
  line: ProductLine;
  vendor: string;
  period: string;
  role: string;
  summary: string;
  stance?: ProductStance;
  audience?: string;
  modules?: string[];
};

export function ProductCard({ product, projectCount }: { product: ProductCardData; projectCount?: number }) {
  const tone = LINE_TONE[product.line];
  const modules = (product.modules ?? []).slice(0, 3);

  return (
    <article className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5">
      <span className={cn("absolute inset-y-0 left-0 w-1", tone.bar)} aria-hidden />
      <div className="flex flex-wrap items-center gap-2 pl-2">
        <span className={cn("rounded-full px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider", tone.badge)}>
          {lineLabel(product.line)}
        </span>
        {product.stance ? (
          <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500">{stanceLabel(product.stance)}</span>
        ) : null}
      </div>
      <h2 className="mt-3 pl-2 text-xl font-semibold text-slate-900">
        <Link href={`/products/${product.slug}`} className="hover:text-sky-800">
          {product.title}
        </Link>
      </h2>
      <p className="mt-1 pl-2 font-mono text-xs text-slate-400">
        {product.period} · {product.role}
      </p>
      {product.audience ? <p className="mt-1 pl-2 font-mono text-[10px] text-slate-400">{product.audience}</p> : null}
      {product.summary ? <p className="mt-2 pl-2 text-sm leading-relaxed text-slate-600">{product.summary}</p> : null}
      {modules.length ? (
        <ul className="mt-3 flex flex-wrap gap-1.5 pl-2">
          {modules.map((module) => (
            <li key={module} className="rounded bg-slate-50 px-2 py-0.5 font-mono text-[10px] text-slate-600">
              {module}
            </li>
          ))}
        </ul>
      ) : null}
      {typeof projectCount === "number" ? (
        <p className="mt-3 pl-2 font-mono text-xs text-slate-400">{projectCount} 个关联项目</p>
      ) : null}
    </article>
  );
}
