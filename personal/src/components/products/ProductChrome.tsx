import Link from "next/link";
import { SectionNavigation } from "@/components/sections/SectionShell";
export function ProductNav({ name = "qiubin / works" }: { name?: string; }) {
  return <><header className="product-nav">
    <Link href="/products" className="product-brand">{name}<span className="brand-dot" />
    </Link>
    <nav aria-label="产品导航">
      <Link href="/products">所有产品</Link>
      <Link href="/">关于创作者 ↗</Link>
    </nav>
  </header>{name === "qiubin / works" && <div className="product-section-nav"><SectionNavigation active="/products" /></div>}</>;
}
export function ProductFooter({ practice = false }: { practice?: boolean; }) {
  return <footer className="product-footer">
    <div>
      <strong>{practice ? "邱斌 · 企业数字化实践" : "由邱斌构建"}</strong>
      <p>{practice ? "连接业务需求、系统协同与实际交付。" : "在 AI、知识与创作之间，持续探索。"}</p>
    </div>
    <Link href="/">认识创作者 ↗</Link>
    <Link href="/products">浏览所有产品 →</Link>
  </footer>;
}
