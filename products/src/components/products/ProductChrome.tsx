import Link from "next/link";
import { listShowcaseProducts } from "@/lib/catalog";
import { getAiforworldHomeHref } from "@/lib/wiki-links";
import { resumeHref } from "@/lib/origins";

function AiforworldMark({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="aiforworld-home"
      aria-label="Aiforworld 首页"
      title="返回 Aiforworld 首页"
    >
      <svg width="22" height="23" viewBox="0 0 24 25" fill="none" aria-hidden="true">
        <path
          d="M2 21.5 10.5 3h3L22 21.5M6 14h12M12 10v11.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <circle cx="12" cy="3" r="2" fill="currentColor" />
      </svg>
      <span>Aiforworld</span>
    </a>
  );
}

export function ProductNav({
  name = "qiubin / works",
  activeSlug,
}: {
  name?: string;
  activeSlug?: string;
}) {
  const showProductIndex = name === "qiubin / works";
  const aiforworldHome = getAiforworldHomeHref();
  const productLinks = listShowcaseProducts().map((item) => ({
    href: `/${item.slug}`,
    label: item.title,
  }));

  return (
    <>
      <header className={showProductIndex ? "product-nav has-index" : "product-nav"}>
        <div className="product-brand-row">
          <AiforworldMark href={aiforworldHome} />
          <Link href="/" className="product-brand">
            {name}
            <span className="brand-dot" />
          </Link>
        </div>
        {showProductIndex ? (
          <nav className="product-name-nav" aria-label="产品名导航">
            {productLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={
                  activeSlug && link.href.endsWith(`/${activeSlug}`) ? "page" : undefined
                }
              >
                {link.label}
              </Link>
            ))}
          </nav>
        ) : null}
        <nav className="product-links" aria-label="产品导航">
          <Link href="/">所有产品</Link>
          <Link href="/resources" aria-current={name === "资源目录" ? "page" : undefined}>资源目录</Link>
          <a href={resumeHref("/")}>关于创作者 ↗</a>
        </nav>
      </header>
    </>
  );
}

export function ProductFooter({ practice = false }: { practice?: boolean }) {
  return (
    <footer className="product-footer">
      <div>
        <strong>{practice ? "Qbin · 企业数字化实践" : "由Qbin构建"}</strong>
        <p>
          {practice
            ? "连接业务需求、系统协同与实际交付。"
            : "在 AI、知识与创作之间，持续探索。"}
        </p>
      </div>
      <a href={resumeHref("/")}>认识创作者 ↗</a>
      <Link href="/">浏览所有产品 →</Link>
    </footer>
  );
}
