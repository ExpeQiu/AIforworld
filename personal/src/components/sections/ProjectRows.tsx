import Link from "next/link";
import type { Project } from "@/lib/timeline";
import { productPublicHref } from "@/lib/product-origin";
export function ProjectRows({ projects }: { projects: Project[] }) {
  return <div className="section-projects">{projects.map(project => <article key={project.slug}>
    <div><span className="section-eyebrow">{project.period}</span><h3><Link href={`/projects/${project.slug}`}>{project.title}<span aria-hidden="true">↗</span></Link></h3><p>{project.summary}</p>{project.contributionRole && <p className="section-role">我的工作 / {project.contributionRole}</p>}</div>
    <div className="section-project-links">{project.resolvedProducts.map(product => <a key={product.slug} href={productPublicHref(product.slug)}>{product.title} →</a>)}<Link className="section-case-link" href={`/projects/${project.slug}`}>查看实践记录 ↗</Link></div>
  </article>)}</div>;
}
