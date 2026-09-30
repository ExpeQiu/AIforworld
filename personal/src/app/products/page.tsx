import type { Metadata } from "next";
import { listProductsByGroup, listProjects } from "@/lib/timeline";
import { ProductCard } from "@/components/ProductCard";
import { ProductChip } from "@/components/ProductChip";

export const metadata: Metadata = {
  title: "我负责的数字化产品",
  description: "我负责的数字化产品，包含自研产品，以及三方产品与解决方案。",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  const groups = listProductsByGroup();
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
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">我负责的数字化产品</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        包含自研产品，以及三方产品与解决方案。先看边界和我做的一段，再看模块与挂接项目。
      </p>
      <div className="mt-10 space-y-12">
        {groups.map((group) => (
          <section key={group.key}>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">{group.label}</h2>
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
