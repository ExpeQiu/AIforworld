"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function ProductNav({ name }: { name: string }) {
  const pathname = usePathname();
  const onCatalog = pathname === "/products";

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f3efe6]/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
        <Link href="/" className="text-sm font-semibold tracking-tight text-stone-900">
          {name}
        </Link>
        <nav className="flex items-center gap-5 text-sm" aria-label="产品导航">
          <Link
            href="/products"
            aria-current={onCatalog ? "page" : undefined}
            className={onCatalog ? "font-medium text-stone-900" : "text-stone-600 hover:text-stone-900"}
          >
            产品
          </Link>
          <Link href="/" className="text-stone-600 hover:text-stone-900">
            关于
          </Link>
        </nav>
      </div>
    </header>
  );
}
