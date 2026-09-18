"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";

const nav = [
  { href: "/", label: "首页" },
  { href: "/#timeline", label: "经历" },
  { href: "/skills", label: "技能" },
  { href: "/products", label: "产品" },
  { href: "/boards/auto", label: "汽车" },
  { href: "/boards/strategy", label: "战略" },
  { href: "/boards/ai-product", label: "AI&Agent" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="text-lg font-semibold tracking-tight text-white">
          qiubin
        </Link>
        <nav className="hidden items-center gap-5 md:flex" aria-label="主导航">
          {nav.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href.startsWith("/#")
                  ? false
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`text-sm ${active ? "font-medium text-white" : "text-white/75 hover:text-white"}`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <button
          ref={buttonRef}
          type="button"
          className="text-white md:hidden"
          aria-label={open ? "关闭菜单" : "打开菜单"}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open ? (
        <nav id={menuId} className="border-t border-white/10 bg-slate-950 px-4 py-3 md:hidden" aria-label="移动导航">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block py-2 text-sm text-white/90"
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
