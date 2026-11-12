import Link from "next/link";
import { SiteWordmark } from "@/components/SiteWordmark";
import { productPublicHref } from "@/lib/product-origin";
import "@/app/sections.css";
export const sectionLinks = [
  { href: "/timeline", label: "经历" }, { href: "/skills", label: "技能" },
  { href: productPublicHref(), label: "产品", external: true }, { href: "/boards/auto", label: "汽车" },
  { href: "/boards/strategy", label: "运营" }, { href: "/boards/ai-product", label: "企业AI" },
];
export function SectionNavigation({ active }: { active: string }) {
  return <nav className="section-global-nav" aria-label="栏目导航">{sectionLinks.map(link => link.external ? <a key={link.href} href={link.href}>{link.label}</a> : <Link key={link.href} href={link.href} aria-current={active === link.href ? "page" : undefined}>{link.label}</Link>)}</nav>;
}
export function SectionShell({ active, theme = "default", children }: { active: string; theme?: string; children: React.ReactNode }) {
  return <div className={`section-site section-theme-${theme}`}>
    <a href="#section-content" className="section-skip">跳至主要内容</a>
    <header className="section-header"><SiteWordmark className="section-wordmark" /><SectionNavigation active={active} /></header>
    <div className="section-container" id="section-content">{children}
      <footer className="section-footer"><div><strong>Qbin / 业务、产品与实践</strong><p>从具体问题出发，在持续实践中连接能力。</p></div><Link href="/">返回主页 ↗</Link><a href={productPublicHref()}>探索产品 →</a></footer>
    </div>
  </div>;
}
export function SectionHero({ label, title, description, aside }: { label: string; title: string; description: string; aside?: React.ReactNode }) {
  return <header className="section-hero"><div><p className="section-eyebrow">{label}</p><h1>{title}</h1><p className="section-lead">{description}</p></div>{aside && <aside>{aside}</aside>}</header>;
}
