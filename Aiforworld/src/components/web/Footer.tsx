import Link from "next/link";
import type { CmsWikiLink } from "@/lib/cms-client";

const footerLinks = [
  { href: "/hub", label: "知识枢纽" },
  { href: "/space", label: "知识体系" },
  { href: "/map", label: "知识地图" },
  { href: "/media", label: "素材中心" },
];

export function Footer({
  siteName,
  slogan,
  wikiLinks,
}: {
  siteName: string;
  slogan: string;
  wikiLinks: CmsWikiLink[];
}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:px-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-lg font-semibold">{siteName}</p>
            <p className="mt-2 text-sm text-white/60">{slogan}</p>
          </div>
          <nav className="flex flex-wrap gap-6" aria-label="页脚导航">
            {footerLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm text-white/70 transition-colors hover:text-white"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <nav className="flex flex-wrap gap-4" aria-label="Wiki 外链">
            {wikiLinks.map((wiki) => (
              <a
                key={wiki.key}
                href={wiki.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-white/70 transition-colors hover:text-white"
              >
                {wiki.label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-8 text-center text-sm text-white/50 md:text-left">
          © {currentYear} {siteName}. 保留所有权利.
        </p>
      </div>
    </footer>
  );
}
