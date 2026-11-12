import Link from "next/link";
import type { ProductNode } from "@/lib/catalog";
import type { ShowcasePage } from "@/lib/product-page";
import { resumeHref } from "@/lib/origins";
import { ProductNav, ProductFooter } from "./ProductChrome";
import { ProductDemo } from "./ProductDemo";
import { ProductGuide } from "./ProductGuide";

export function ProductLanding({ node, page }: { node: ProductNode; page: ShowcasePage }) {
  const slug = node.product.slug;
  return (
    <div className={`product-site theme-${page.theme}`}>
      <ProductNav name={`${page.mark} ${node.product.title}`} />
      <div className="product-container">
        <header className="landing-hero">
          <div>
            <p className="eyebrow">{page.category}</p>
            <h1>{page.headline}</h1>
            <p className="hero-description">{page.description}</p>
            <div className="hero-actions">
              <a className="product-button" href="#explore">
                {page.action} <span>↘</span>
              </a>
              <a href="#about-product">了解设计理念</a>
            </div>
          </div>
          <div className="hero-aside">
            <span className="hero-symbol" aria-hidden="true">
              {page.mark}
            </span>
            <p>{page.note}</p>
            <span className="status-label">产品介绍 / {page.badge}</span>
          </div>
        </header>
        <nav className="section-nav" aria-label="页面章节">
          <a href="#explore">{page.exploreNav}</a>
          <a href="#use-cases">使用路径</a>
          <a href="#about-product">设计理念</a>
          <a href="#resources">相关资料</a>
        </nav>
        <ProductDemo slug={slug} demo={page.demo} references={node.product.resolvedWiki.map((item) => ({ label: item.label, href: item.href }))} />
        <ProductGuide slug={slug} guide={page.guide} />
        <section className="product-story" id="about-product">
          <div>
            <p className="eyebrow">WHY THIS EXISTS</p>
            <h2>{page.principle}</h2>
          </div>
          <div>
            <p>{page.explanation}</p>
            <h3>适用范围</h3>
            <p>{node.product.boundary}</p>
            <p className="availability-note">
              本页展示产品设计与使用方式。
              {page.demo.kind === "knowledge" ? "可通过主题链接继续阅读。" : "交互内容为预设示例，未接入在线生成服务。"}
            </p>
          </div>
        </section>
        <section className="product-resources" id="resources">
          <div>
            <p className="eyebrow">EXPLORE FURTHER</p>
            <h2>继续探索</h2>
          </div>
          <div className="resource-list">
            {node.product.resolvedWiki.map((item) => (
              <a href={item.href} key={item.href}>
                <span>相关资料</span>
                <strong>{item.label}</strong>
                <span>↗</span>
              </a>
            ))}
            {node.related.map((item) => (
              <Link href={`/${item.slug}`} key={item.slug}>
                <span>关联产品</span>
                <strong>{item.title}</strong>
                <span>→</span>
              </Link>
            ))}
            {node.projects.map((item) => (
              <a href={resumeHref(`/projects/${item.slug}`)} key={item.slug}>
                <span>实践记录</span>
                <strong>{item.title}</strong>
                <span>→</span>
              </a>
            ))}
          </div>
        </section>
        <section className="creator-note">
          <span className="eyebrow">BEHIND THE PRODUCT</span>
          <h2>设计与构建 / Qbin</h2>
          <p>{node.product.contribution}</p>
          <a href={resumeHref("/")}>了解我的工作与实践 ↗</a>
        </section>
        <ProductFooter />
      </div>
    </div>
  );
}
