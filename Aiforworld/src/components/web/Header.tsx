"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  matchPaths?: string[];
  external?: boolean;
};

const internalNav: NavItem[] = [
  { href: "/hub", label: "知识枢纽" },
  { href: "/articles", label: "内容" },
];

const afterProductsNav: NavItem[] = [
  { href: "/media", label: "创意", matchPaths: ["/media"] },
  { href: "/map", label: "知识地图" },
];

function isActive(pathname: string, href: string, matchPaths?: string[]) {
  const paths = matchPaths ?? [href];
  return paths.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))
  );
}

export function Header({
  siteName,
  aboutMeHref,
  productsHref,
}: {
  siteName: string;
  aboutMeHref: string;
  productsHref: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mainNav: NavItem[] = [
    ...internalNav,
    { href: productsHref, label: "产品", external: true },
    ...afterProductsNav,
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#111c1b]/95 backdrop-blur-md">
      <div className="relative mx-auto flex h-14 max-w-[1336px] items-center justify-between px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="z-10 flex items-center gap-2.5 text-lg font-medium tracking-[-0.045em] text-[#f2f4ed]"
          aria-label={`${siteName} 首页`}
          onClick={() => setMobileOpen(false)}
        >
          <svg width="24" height="25" viewBox="0 0 24 25" fill="none" aria-hidden="true"><path d="M2 21.5 10.5 3h3L22 21.5M6 14h12M12 10v11.5" stroke="#d2f59a" strokeWidth="1.7" strokeLinejoin="round" /><circle cx="12" cy="3" r="2" fill="#d2f59a" /></svg>
          {siteName}
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-6 lg:flex"
          aria-label="主导航"
        >
          {mainNav.map((item) => {
            const active = !item.external && isActive(pathname, item.href, item.matchPaths);
            const className = `relative py-1 text-xs transition-colors ${
              active
                ? "font-medium text-[#d2f59a]"
                : "text-[#aebcb1] hover:text-white"
            }`;
            if (item.external) {
              return (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={className}
                >
                  {item.label}
                </a>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={className}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-[19px] left-0 right-0 h-px bg-[#d2f59a]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          <a
            href={aboutMeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] text-[#aebcb1] transition-colors hover:text-white"
          >
            About me
          </a>
          <Link href="/hub" className="inline-flex min-h-8 items-center gap-3 rounded border border-[#d2f59a]/30 px-3 text-[10px] text-[#d2f59a] transition hover:bg-[#d2f59a]/10">开始探索 <ArrowUpRight size={13} /></Link>
        </div>

        <button
          type="button"
          className="z-10 flex h-10 w-10 items-center justify-center rounded text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2f59a] lg:hidden"
          aria-label={mobileOpen ? "关闭菜单" : "打开菜单"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-white/10 bg-[#111c1b] px-5 py-5 lg:hidden"
          aria-label="移动导航"
        >
          <ul className="space-y-3">
            {mainNav.map((item) => (
              <li key={item.href}>
                {item.external ? (
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded px-1 py-2 text-sm text-white/90 hover:text-[#d2f59a]"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    href={item.href}
                    className="block rounded px-1 py-2 text-sm text-white/90 hover:text-[#d2f59a]"
                    aria-current={isActive(pathname, item.href, item.matchPaths) ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
            <li>
              <a
                href={aboutMeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-sm text-white/70"
              >
                About me
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
