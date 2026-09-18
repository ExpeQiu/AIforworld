import type { Metadata } from "next";
import { listProductsByLine, listProjects } from "@/lib/timeline";
import { ProductCard } from "@/components/ProductCard";
import { ProductChip } from "@/components/ProductChip";

export const metadata: Metadata = {
  title: "产品",
  description: "过往参与的 SAP、汽车 SCRM，以及自研产品。",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  const lines = listProductsByLine();
  const projects = listProjects();
  const counts = new Map<string, number>();
  for (const project of projects) {
    for (const slug of project.productSlugs) {
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Products</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">产品</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        每条产品线共用同一套模版：先看边界和我做的一段，再看模块与挂接项目。SAP / SCRM 是过往参与，自研是本人负责。
      </p>
      <div className="mt-10 space-y-12">
        {lines.map((group) => (
          <section key={group.line}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-sm uppercase tracking-wider text-slate-400">{group.label}</h2>
              <ol className="flex flex-wrap items-center gap-2">
                {group.products.map((product, index) => (
                  <li key={product.slug} className="flex items-center gap-2">
                    {index > 0 ? (
                      <span className="text-slate-300" aria-hidden>
                        →
                      </span>
                    ) : null}
                    <ProductChip product={product} />
                  </li>
                ))}
              </ol>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.products.map((product) => (
                <ProductCard key={product.slug} product={product} projectCount={counts.get(product.slug) ?? 0} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
