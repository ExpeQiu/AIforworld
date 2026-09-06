"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import type { CmsWikiLink } from "@/lib/cms-client";

const mainNav = [
  { href: "/hub", label: "知识枢纽" },
  { href: "/space", label: "知识体系" },
  { href: "/map", label: "知识地图" },
  { href: "/media", label: "素材中心", matchPaths: ["/media"] },
];

function isActive(pathname: string, href: string, matchPaths?: string[]) {
  const paths = matchPaths ?? [href];
  return paths.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))
  );
}

export function Header({
  siteName,
  wikiLinks,
}: {
  siteName: string;
  wikiLinks: CmsWikiLink[];
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
      <div className="relative mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="z-10 text-xl font-semibold tracking-tight text-white"
          aria-label={`${siteName} 首页`}
        >
          {siteName}
        </Link>

        <nav
          className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex"
          aria-label="主导航"
        >
          {mainNav.map((item) => {
            const active = isActive(pathname, item.href, item.matchPaths);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative py-1 text-sm transition-colors ${
                  active
                    ? "font-medium text-white"
                    : "text-white/75 hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute -bottom-[17px] left-0 right-0 h-px bg-white" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          {wikiLinks.map((wiki) => (
            <a
              key={wiki.key}
              href={wiki.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-white/60 transition-colors hover:text-white"
            >
              {wiki.label}
            </a>
          ))}
        </div>

        <button
          type="button"
          className="z-10 text-white md:hidden"
          aria-label={mobileOpen ? "关闭菜单" : "打开菜单"}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-white/10 bg-slate-950 px-4 py-4 md:hidden"
          aria-label="移动导航"
        >
          <ul className="space-y-3">
            {mainNav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="block text-sm text-white/90"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            {wikiLinks.map((wiki) => (
              <li key={wiki.key}>
                <a
                  href={wiki.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-sm text-white/70"
                >
                  {wiki.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
