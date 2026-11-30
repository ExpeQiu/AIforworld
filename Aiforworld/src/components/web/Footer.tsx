import type { CmsWikiLink } from "@/lib/cms-client";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Footer({
  siteName,
  wikiLinks,
  productsHref,
}: {
  siteName: string;
  wikiLinks: CmsWikiLink[];
  productsHref: string;
}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#111c1b] text-[#e4ece2]">
      <div className="mx-auto max-w-[1336px] px-5 pt-12 pb-6 sm:px-8 lg:px-12">
        <div className="grid gap-10 pb-10 md:grid-cols-[1.2fr_2fr] md:gap-16">
          <div>
            <Link href="/" className="text-2xl font-medium tracking-[-0.045em]">{siteName}<span className="text-[#d2f59a]">.</span></Link>
            <p className="mt-3 text-xs leading-7 text-[#9cafa0]">理解变化，连接新知。<br />一个持续生长的开放知识空间。</p>
          </div>
        <ul className="grid gap-6 sm:grid-cols-3">
          {wikiLinks.map((wiki) => (
            <li key={wiki.key}>
              <a
                href={wiki.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block border-t border-[#9bae9b]/25 pt-4 transition hover:border-[#d2f59a]"
              >
                <h3 className="flex items-center justify-between gap-2 text-sm font-medium">{wiki.label}<ArrowUpRight size={14} className="text-[#9cafa0] transition group-hover:text-[#d2f59a]" /></h3>
                <p className="mt-2 text-[11px] leading-6 text-[#9cafa0]">{wiki.summary}</p>
              </a>
            </li>
          ))}
        </ul>
        </div>
        <div className="flex flex-col-reverse justify-between gap-5 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
          <p className="font-mono text-[9px] tracking-wide text-[#829887]">© {currentYear} {siteName}. 保留所有权利。</p>
          <nav aria-label="页脚导航" className="flex flex-wrap gap-x-6 gap-y-3 text-[10px] text-[#9cafa0]"><Link href="/hub" className="hover:text-[#d2f59a]">知识枢纽</Link><Link href="/articles" className="hover:text-[#d2f59a]">内容</Link><a href={productsHref} target="_blank" rel="noopener noreferrer" className="hover:text-[#d2f59a]">产品</a><Link href="/media" className="hover:text-[#d2f59a]">创意</Link><Link href="/map" className="hover:text-[#d2f59a]">知识地图</Link><Link href="/docs" className="hover:text-[#d2f59a]">技术文档</Link><Link href="/archive/space" className="hover:text-[#d2f59a]">知识体系归档</Link></nav>
        </div>
      </div>
    </footer>
  );
}
