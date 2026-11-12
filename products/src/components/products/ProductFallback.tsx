import Link from "next/link";
import type { ProductNode } from "@/lib/catalog";
import { resumeHref } from "@/lib/origins";
import { ProductFooter, ProductNav } from "./ProductChrome";

export function ProductFallback({ node }: { node: ProductNode }) {
  const { product, related, projects } = node;
  return (
    <div className="product-site">
      <ProductNav name={product.title} />
      <div className="product-container">
        <header className="practice-hero">
          <div>
            <p className="eyebrow">{product.vendor}</p>
            <h1>{product.title}</h1>
            <p className="hero-description">{product.summary}</p>
          </div>
          <aside className="practice-profile">
            <dl>
              <div>
                <dt>时间</dt>
                <dd>{product.period || "—"}</dd>
              </div>
              <div>
                <dt>角色</dt>
                <dd>{product.role || "—"}</dd>
              </div>
            </dl>
          </aside>
        </header>
        <section className="product-story" id="about-product">
          <div>
            <p className="eyebrow">SCOPE</p>
            <h2>产品边界</h2>
          </div>
          <div>
            <p>{product.boundary || "待补边界。"}</p>
            <h3>我的一段</h3>
            <p>{product.contribution || "待补职责切片。"}</p>
          </div>
        </section>
        <section className="product-resources">
          <div>
            <h2>继续看</h2>
          </div>
          <div className="resource-list">
            {related.map((item) => (
              <Link key={item.slug} href={`/${item.slug}`}>
                <span>关联产品</span>
                <strong>{item.title}</strong>
                <span>→</span>
              </Link>
            ))}
            {projects.map((item) => (
              <a key={item.slug} href={resumeHref(`/projects/${item.slug}`)}>
                <span>实践记录</span>
                <strong>{item.title}</strong>
                <span>↗</span>
              </a>
            ))}
          </div>
        </section>
        <ProductFooter />
      </div>
    </div>
  );
}
