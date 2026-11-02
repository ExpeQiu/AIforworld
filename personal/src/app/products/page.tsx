import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/lib/timeline";
import { showcases } from "@/lib/product-showcase";
import { ProductNav, ProductFooter } from "@/components/products/ProductChrome";
import "./products.css";
export const metadata: Metadata = { title: "产品与创造", description: "邱斌的开放项目与产品：探索 AI、知识与创作之间的可能。", alternates: { canonical: "/products" }, openGraph: { title: "产品与创造 | 邱斌", description: "探索 AI、知识与创作之间的可能。", url: "/products" } };
export default function ProductsPage() {
  const practice = listProducts().filter(product => product.line !== "self");
  return <div className="product-site theme-directory">
    <ProductNav />
    <div className="product-container">
      <header className="directory-hero">
        <p className="eyebrow">INDEPENDENT PROJECTS / 邱斌的产品实验</p>
        <h1>把想法，<br />做成可以探索的东西<span>。</span>
        </h1>
        <div className="directory-intro">
          <p>围绕 AI、知识与创作，<br />构建工具，也连接新的可能。</p>
          <a href="#collection">探索产品 ↓</a>
        </div>
      </header>
      <nav className="product-directory-jumps" aria-label="产品目录分区"><a href="#collection">自研产品 / {Object.keys(showcases).length}</a><a href="#enterprise-practice">企业实践 / {practice.length}</a></nav>
      <section id="collection" className="product-collection" aria-label="自研产品">{Object.entries(showcases).map(([slug, entry], index) => <Link href={`/products/${slug}`} className={`showcase-card theme-${entry.theme}`} key={slug}>
        <div className="card-heading">
          <span className="eyebrow">0{index + 1} / {entry.category}</span>
          <span aria-hidden="true">↗</span>
        </div>
        <div className={`product-preview preview-${entry.theme}`} aria-hidden="true">{slug === "writing-agent" ? <>
          <div className="mini-outline">目录<br />
            <b>01 / 构思</b>
            <br />02 / 连接<br />03 / 成稿</div>
          <div className="mini-paper">
            <small>CHAPTER 02</small>
            <h3>想法，从这里展开。</h3>
            <p>每一次回看，都是向作品靠近一步。</p>
            <div className="paper-lines" />
          </div>
        </> : slug === "knowledge-space" ? <div className="mini-garden">
          <small>一条知识，无限连接</small>
          <h3>AI ↗ 创作<br />知识 ↗ 世界</h3>
          <span>发现 · 连接 · 生长</span>
        </div> : slug === "skill-platform" ? <div className="mini-pipeline">
          <small>ONE TASK. CONNECTED SKILLS.</small>{["Router", "Loader", "Executor"].map((label, i) => <div key={label}>
            <span>0{i + 1}</span>{label}<span>↓</span>
          </div>)}</div> : <div className="mini-answer">
          <p>如何理解智能座舱？</p>
          <div>
            <strong>从场景到知识。</strong>
            <p>找到概念，也保留继续阅读的路径。</p>
            <small>参考入口 ↗ 智能座舱</small>
          </div>
        </div>}</div>
        <div className="card-copy">
          <span className="status-label">{slug === "knowledge-space" ? "主题探索" : "交互示例"}</span>
          <h2>{entry.name}</h2>
          <p>{entry.description}</p>
          <span className="card-action">了解产品 <span>→</span>
          </span>
        </div>
      </Link>)}</section>
      <section className="practice-section" id="enterprise-practice">
        <div>
          <p className="eyebrow">SELECTED EXPERIENCE</p>
          <h2>企业实践</h2>
          <p>参与建设与实施的业务系统。</p>
        </div>
        <div>{practice.map(product => <Link href={`/products/${product.slug}`} key={product.slug}>
          <span>{product.title}</span>
          <small>{product.role}</small>
          <span>↗</span>
        </Link>)}</div>
      </section>
      <ProductFooter />
    </div>
  </div>;
}
