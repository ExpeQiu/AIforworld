"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home, ImageIcon, LayoutGrid, Map, ScrollText, Settings, Upload } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "概览", icon: Home },
  { href: "/hub", label: "Hub 编排", icon: LayoutGrid },
  { href: "/docs", label: "文档", icon: FileText },
  { href: "/map", label: "知识地图", icon: Map },
  { href: "/media", label: "素材", icon: ImageIcon },
  { href: "/export", label: "导出 / 校验", icon: Upload },
  { href: "/sites", label: "站点", icon: Settings },
  { href: "/audit", label: "审计", icon: ScrollText },
];

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm",
              active ? "bg-zinc-900 text-white" : "text-zinc-700 hover:bg-zinc-100"
            )}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
