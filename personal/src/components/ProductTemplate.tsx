import Link from "next/link";
import type { ProductNode } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";

export function ProductTemplate({ node }: { node: ProductNode }) {
  const { product, projects, related } = node;
  const [primary, ...moreEntries] = product.entries;
  const open = product.entries.length > 0;

  return (
    <article className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <nav className="text-sm text-stone-500">
        <Link href="/products" className="hover:text-stone-900 hover:underline">
          产品
        </Link>
        <span aria-hidden> / </span>
        <span>{product.title}</span>
      </nav>

      <header className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
        <div>
          <p className="text-sm text-stone-500">{open ? "可以访问" : "公开介绍"}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">{product.title}</h1>
          {product.summary ? <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-600">{product.summary}</p> : null}
          {product.audience ? <p className="mt-4 text-sm text-stone-500">面向{product.audience}</p> : null}
          {primary ? (
            <div className="mt-8 flex flex-col items-start gap-3">
              <a href={primary.href} className="inline-flex rounded-full bg-stone-950 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800">
                {primary.title}
              </a>
              {moreEntries.length ? (
                <ul className="flex flex-wrap gap-x-4 gap-y-2">
                  {moreEntries.map((entry) => (
                    <li key={entry.href}>
                      <a href={entry.href} className="text-sm text-stone-700 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900">
                        {entry.title}
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="mt-8 text-sm text-stone-500">这里还没有公开地址，只做介绍。</p>
          )}
        </div>

        {product.modules.length ? (
          <aside className="rounded-[1.5rem] bg-white p-7 sm:p-8">
            <p className="text-xs tracking-[0.14em] text-stone-400">现在提供</p>
            <ol className="mt-5 divide-y divide-stone-200">
              {product.modules.map((module, index) => (
                <li key={module} className="flex items-baseline gap-4 py-3 text-lg text-stone-900">
                  <span className="font-mono text-xs text-stone-400">{String(index + 1).padStart(2, "0")}</span>
                  {module}
                </li>
              ))}
            </ol>
          </aside>
        ) : null}
      </header>

      <section className="mt-14 grid gap-4 lg:grid-cols-2">
        {product.audience ? (
          <div className="rounded-[1.5rem] bg-white p-7">
            <h2 className="text-sm font-medium text-stone-500">适合谁</h2>
            <p className="mt-3 text-lg leading-relaxed text-stone-900">{product.audience}</p>
            {product.body ? <div className="mt-3 text-sm leading-7 text-stone-600">{renderMarkdown(product.body)}</div> : null}
          </div>
        ) : null}
        {product.boundary ? (
          <div className="rounded-[1.5rem] bg-[#faf6f0] p-7">
            <h2 className="text-sm font-medium text-stone-500">不在这个产品里</h2>
            <p className="mt-3 text-base leading-relaxed text-stone-800">{product.boundary}</p>
          </div>
        ) : null}
      </section>

      {related.length ? (
        <section className="mt-14">
          <h2 className="text-sm font-medium text-stone-500">可以接着看</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={`/products/${item.slug}`} className="block rounded-2xl bg-white px-5 py-4 hover:bg-stone-50">
                  <span className="font-medium text-stone-950">{item.title}</span>
                  {item.summary ? <span className="mt-1 block text-sm leading-6 text-stone-600">{item.summary}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {product.contribution || projects.length ? (
        <section className="mt-14 border-t border-stone-200 pt-8">
          <h2 className="text-sm font-medium text-stone-500">谁在推进</h2>
          {product.contribution ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-stone-600">{product.contribution}</p> : null}
          {product.period || product.role ? (
            <p className="mt-2 text-sm text-stone-500">
              {[product.period, product.role].filter(Boolean).join(" · ")}
            </p>
          ) : null}
          {projects.length ? (
            <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              {projects.map((project) => (
                <li key={project.slug}>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="text-sm text-stone-700 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900"
                  >
                    项目背景 · {project.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}
    </article>
  );
}
