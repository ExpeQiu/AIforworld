"use client";

import { usePathname } from "next/navigation";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";

function isProductRoute(pathname: string) {
  return pathname === "/products" || pathname.startsWith("/products/");
}

export function SiteFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (isProductRoute(pathname)) return children;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header />
      <main className="flex-1 pt-14">{children}</main>
      <Footer />
    </div>
  );
}
