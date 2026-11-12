"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  Briefcase,
  Clock,
  FileText,
  Home,
  Images,
  LayoutGrid,
  Map,
  Newspaper,
  Package,
  ScrollText,
  Settings,
  Sparkles,
  Upload,
  UserRound,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteKind } from "@/lib/sites-config";

type NavItem = { href: string; label: string; icon: typeof Home; match?: string[] };

/** 门户：对齐 www 主轴；媒体库独立于创意 */
const PORTAL_NAV: NavItem[] = [
  { href: "/", label: "概览", icon: Home },
  { href: "/hub", label: "知识枢纽", icon: LayoutGrid, match: ["/hub"] },
  { href: "/content", label: "内容", icon: Newspaper, match: ["/content"] },
  { href: "/creative", label: "创意", icon: Sparkles, match: ["/creative"] },
  { href: "/media", label: "媒体库", icon: Images, match: ["/media"] },
  { href: "/map", label: "知识地图", icon: Map, match: ["/map"] },
  { href: "/export", label: "导出 / 校验", icon: Upload },
  { href: "/sites", label: "品牌与外链", icon: Settings },
  { href: "/agent", label: "Agent 接入", icon: Bot, match: ["/agent"] },
  { href: "/audit", label: "审计", icon: ScrollText },
];

/** Wiki：文档 + 媒体库（正文/封面可嵌入） */
const WIKI_NAV: NavItem[] = [
  { href: "/", label: "概览", icon: Home },
  { href: "/docs", label: "文档", icon: FileText, match: ["/docs"] },
  { href: "/media", label: "媒体库", icon: Images, match: ["/media"] },
  { href: "/export", label: "导出 / 校验", icon: Upload },
  { href: "/agent", label: "Agent 接入", icon: Bot, match: ["/agent"] },
  { href: "/audit", label: "审计", icon: ScrollText },
];

/** 履历：对齐 personal 前台轴；/docs 作兜底 */
const RESUME_NAV: NavItem[] = [
  { href: "/", label: "概览", icon: Home },
  { href: "/profile", label: "档案", icon: UserRound, match: ["/profile"] },
  { href: "/timeline", label: "时间轴", icon: Clock, match: ["/timeline"] },
  { href: "/skills", label: "技能", icon: Wrench, match: ["/skills"] },
  { href: "/projects", label: "项目", icon: Briefcase, match: ["/projects"] },
  { href: "/docs", label: "全部文档", icon: FileText, match: ["/docs"] },
  { href: "/media", label: "媒体库", icon: Images, match: ["/media"] },
  { href: "/export", label: "导出 / 校验", icon: Upload },
  { href: "/agent", label: "Agent 接入", icon: Bot, match: ["/agent"] },
  { href: "/audit", label: "审计", icon: ScrollText },
];

const NAV_BY_KIND: Record<SiteKind, { title: string; items: NavItem[] }> = {
  portal: { title: "门户入口", items: PORTAL_NAV },
  wiki: { title: "Wiki 入口", items: WIKI_NAV },
  resume: { title: "履历入口", items: RESUME_NAV },
  product: {
    title: "产品入口",
    items: [
      { href: "/", label: "概览", icon: Home },
      { href: "/products", label: "产品", icon: Package, match: ["/products"] },
      { href: "/docs", label: "全部文档", icon: FileText, match: ["/docs"] },
      { href: "/media", label: "媒体库", icon: Images, match: ["/media"] },
      { href: "/export", label: "导出 / 校验", icon: Upload },
      { href: "/agent", label: "Agent 接入", icon: Bot, match: ["/agent"] },
      { href: "/audit", label: "审计", icon: ScrollText },
    ],
  },
};

function isActive(pathname: string, item: NavItem) {
  if (item.href === "/") return pathname === "/";
  const paths = item.match ?? [item.href];
  return paths.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

export function NavLinks({ kind }: { kind: SiteKind }) {
  const pathname = usePathname();
  const { title, items } = NAV_BY_KIND[kind];

  return (
    <div>
      <p className="mb-1 px-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--sidebar-muted)]">
        {title}
      </p>
      <nav className="space-y-1" aria-label={title}>
        {items.map((item) => {
          const active = isActive(pathname, item);
          return (
            <Link
              key={`${kind}-${item.href}`}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-[var(--accent)]/15 font-medium text-[var(--accent)]"
                  : "text-[var(--sidebar-fg)] hover:bg-white/5 hover:text-[#f2f4ed]"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
