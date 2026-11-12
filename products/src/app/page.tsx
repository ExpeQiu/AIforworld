import type { Metadata } from "next";
import Link from "next/link";
import { listProducts, listShowcaseProducts } from "@/lib/catalog";
import { ProductFooter, ProductNav } from "@/components/products/ProductChrome";

export const metadata: Metadata = {
  title: "产品与实践",
  description: "Qbin的 AI 产品、企业数字化实践和开发资源。",
  alternates: { canonical: "/" },
};

const topics: Record<string, string> = {
  "writing-agent": "跨设备编排",
  "knowledge-space": "企业内容创作",
  "skill-platform": "本机任务执行",
  "cockpit-assistant": "内容审核与分发",
};

export default function ProductsPage() {
  const showcase = listShowcaseProducts();
  const practices = listProducts().filter((product) => product.page?.kind === "practice");

  return (
    <div className="product-site portfolio">
      <ProductNav name="产品与实践" />
      <main className="product-container">
        <header className="portfolio-hero">
          <div>
            <h1>把 AI 做成<br />可以上手的工具<span>。</span></h1>
            <p>从跨设备调度和本机执行，到企业内容生产与多站点分发，按手头的任务找到对应的产品。</p>
            <a className="portfolio-button" href="#collection">浏览自研产品 <span aria-hidden="true">↓</span></a>
          </div>
          <aside className="portfolio-index" aria-labelledby="portfolio-index-heading">
            <h2 id="portfolio-index-heading">按任务探索</h2>
            {showcase.map((product) => (
              <Link href={`/${product.slug}`} key={product.slug}>
                <strong>{topics[product.slug] ?? product.title}</strong>
                <span>{product.title}</span>
                <span aria-hidden="true">↗</span>
              </Link>
            ))}
          </aside>
        </header>

        <section id="collection" className="portfolio-section" aria-labelledby="collection-title">
          <h2 id="collection-title">自研产品</h2>
          <div className="portfolio-grid">
            {showcase.map(({ slug, title, page }) => (
              <Link href={`/${slug}`} key={slug} className={`portfolio-card theme-${page.theme}`}>
                <div className="portfolio-card-top">
                  <span>{page.badge}</span>
                  <span aria-hidden="true">↗</span>
                </div>
                <h3>{title}</h3>
                <p>{page.description}</p>
              </Link>
            ))}
          </div>
        </section>

        {practices.length > 0 && (
          <section className="portfolio-section portfolio-practices" aria-labelledby="practice-title">
            <h2 id="practice-title">企业实践</h2>
            <div>
              {practices.map(({ slug, title, summary }) => (
                <Link key={slug} href={`/${slug}`}>
                  <strong>{title}</strong><span>{summary}</span><span aria-hidden="true">→</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="portfolio-resource" aria-labelledby="resource-title">
          <div>
            <h2 id="resource-title">资源目录</h2>
            <p>查找 Harness、技能与开源项目。</p>
          </div>
          <Link href="/resources" className="portfolio-button">浏览资源 <span aria-hidden="true">→</span></Link>
        </section>
      </main>
      <div className="product-container"><ProductFooter /></div>
    </div>
  );
}
