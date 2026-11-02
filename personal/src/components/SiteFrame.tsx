"use client";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export function SiteFrame({ children }: { children: React.ReactNode; }) {
  const path = usePathname();
  const independent = path === "/" || path === "/timeline" || path === "/skills" || path.startsWith("/boards/") || path === "/products" || path.startsWith("/products/");
  if (independent) return <main id="main-content">{children}</main>;
  return <div className="flex min-h-screen flex-col bg-[var(--background)]">
    <Header />
    <main className="flex-1 pt-14">{children}</main>
    <Footer />
  </div>;
}
