import Link from "next/link";
import type { ProductNode } from "@/lib/timeline";
import { showcases, type ShowcaseSlug } from "@/lib/product-showcase";
import { ProductNav, ProductFooter } from "./ProductChrome";
import { ProductDemo } from "./ProductDemo";
import { ProductGuide } from "./ProductGuide";
export function ProductLanding({ slug, node }: { slug: ShowcaseSlug; node: ProductNode; }) {
  const entry = showcases[slug];
  return <div className={`product-site theme-${entry.theme}`}>
    <ProductNav name={`${entry.mark} ${entry.name}`} />
    <div className="product-container">
      <header className="landing-hero">
        <div>
          <p className="eyebrow">{entry.category}</p>
          <h1>{entry.headline}</h1>
          <p className="hero-description">{entry.description}</p>
          <div className="hero-actions">
            <a className="product-button" href="#explore">{entry.action} <span>↘</span>
            </a>
            <a href="#about-product">了解设计理念</a>
          </div>
        </div>
        <div className="hero-aside">
          <span className="hero-symbol" aria-hidden="true">{entry.mark}</span>
          <p>{entry.note}</p>
          <span className="status-label">产品介绍 / {slug === "knowledge-space" ? "主题导航" : "交互示例"}</span>
        </div>
      </header>
      <nav className="section-nav" aria-label="页面章节">
        <a href="#explore">{slug === "knowledge-space" ? "主题探索" : "使用示例"}</a>
        <a href="#use-cases">使用路径</a>
        <a href="#about-product">设计理念</a>
        <a href="#resources">相关资料</a>
      </nav>
      <ProductDemo key={slug} slug={slug} references={node.product.resolvedWiki.map(x => ({ label: x.label, href: x.href }))} />
      <ProductGuide slug={slug} />
      <section className="product-story" id="about-product">
        <div>
          <p className="eyebrow">WHY THIS EXISTS</p>
          <h2>{entry.principle}</h2>
        </div>
        <div>
          <p>{entry.explanation}</p>
          <h3>适用范围</h3>
          <p>{node.product.boundary}</p>
          <p className="availability-note">本页展示产品设计与使用方式。{slug === "knowledge-space" ? "可通过主题链接继续阅读。" : "交互内容为预设示例，未接入在线生成服务。"}</p>
        </div>
      </section>
      <section className="product-resources" id="resources">
        <div>
          <p className="eyebrow">EXPLORE FURTHER</p>
          <h2>继续探索</h2>
        </div>
        <div className="resource-list">{node.product.resolvedWiki.map(item => <a href={item.href} key={item.href}>
          <span>相关资料</span>
          <strong>{item.label}</strong>
          <span>↗</span>
        </a>)}{node.related.map(item => <Link href={`/products/${item.slug}`} key={item.slug}>
          <span>关联产品</span>
          <strong>{item.title}</strong>
          <span>→</span>
        </Link>)}{node.projects.map(item => <Link href={`/projects/${item.slug}`} key={item.slug}>
          <span>实践记录</span>
          <strong>{item.title}</strong>
          <span>→</span>
        </Link>)}</div>
      </section>
      <section className="creator-note">
        <span className="eyebrow">BEHIND THE PRODUCT</span>
        <h2>设计与构建 / 邱斌</h2>
        <p>{node.product.contribution}</p>
        <Link href="/">了解我的工作与实践 ↗</Link>
      </section>
      <ProductFooter />
    </div>
  </div>;
}
