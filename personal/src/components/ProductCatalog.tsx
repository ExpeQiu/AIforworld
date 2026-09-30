import Link from "next/link";

export type CatalogProductLink = {
  title: string;
  slug: string;
  summary: string;
};

export type CatalogProject = {
  title: string;
  slug: string;
  context: string;
  summary: string;
  products: CatalogProductLink[];
};

function ProjectLink({ slug, title }: { slug: string; title: string }) {
  return (
    <Link href={`/projects/${slug}`} className="text-sm text-stone-500 underline decoration-stone-300 underline-offset-4 hover:text-stone-800">
      项目背景 · {title}
    </Link>
  );
}

function SingleProduct({ project }: { project: CatalogProject }) {
  const product = project.products[0];
  if (!product) {
    return (
      <article className="flex h-full flex-col rounded-[1.5rem] bg-white p-6 sm:p-7">
        <h3 className="text-2xl font-semibold tracking-tight text-stone-950">{project.title}</h3>
        <p className="mt-3 text-sm text-stone-500">{project.context}</p>
        <p className="mt-4 text-base leading-relaxed text-stone-700">{project.summary}</p>
        <div className="mt-6">
          <ProjectLink slug={project.slug} title={project.title} />
        </div>
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col rounded-[1.5rem] bg-white p-6 sm:p-7">
      <h3 className="text-2xl font-semibold tracking-tight text-stone-950">
        <Link href={`/products/${product.slug}`} className="hover:underline">
          {product.title}
        </Link>
      </h3>
      <p className="mt-3 text-sm text-stone-500">{project.context}</p>
      <p className="mt-4 text-base leading-relaxed text-stone-700">{product.summary}</p>
      <div className="mt-6">
        <ProjectLink slug={project.slug} title={project.title} />
      </div>
    </article>
  );
}

function ProductGroup({ project }: { project: CatalogProject }) {
  return (
    <article className="flex h-full flex-col rounded-[1.5rem] bg-white p-6 sm:p-7">
      <p className="text-sm text-stone-500">{project.context}</p>
      <h3 className="mt-2 text-2xl font-semibold tracking-tight text-stone-950">{project.title}</h3>
      <p className="mt-3 text-base leading-relaxed text-stone-700">{project.summary}</p>
      <ul className="mt-5 divide-y divide-stone-200 border-y border-stone-200">
        {project.products.map((product) => (
          <li key={product.slug} className="py-3">
            <Link href={`/products/${product.slug}`} className="font-medium text-stone-950 hover:underline">
              {product.title}
            </Link>
            <p className="mt-1 text-sm leading-6 text-stone-600">{product.summary}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <ProjectLink slug={project.slug} title={project.title} />
      </div>
    </article>
  );
}

export function CatalogBoard({
  title,
  description,
  projects,
  tone,
}: {
  title: string;
  description: string;
  projects: CatalogProject[];
  tone: "self" | "lead";
}) {
  return (
    <section>
      <div className="max-w-2xl">
        <h2 className="text-sm font-medium tracking-[0.14em] text-stone-500">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">{description}</p>
      </div>
      <div className={`mt-5 grid gap-4 lg:grid-cols-2 ${tone === "lead" ? "[&_article]:bg-[#faf6f0]" : ""}`}>
        {projects.map((project) =>
          project.products.length > 1 ? (
            <ProductGroup key={project.slug} project={project} />
          ) : (
            <SingleProduct key={project.slug} project={project} />
          ),
        )}
      </div>
    </section>
  );
}
