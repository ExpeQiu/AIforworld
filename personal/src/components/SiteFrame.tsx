"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

const avatarApi =
  process.env.NEXT_PUBLIC_AVATAR_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3010/api/avatar/chat"
    : "https://www.aiforworld.cn/api/avatar/chat");

export function SiteFrame({ children }: { children: React.ReactNode; }) {
  const path = usePathname();
  if (path === "/access") return children;
  const independent = path === "/" || path === "/timeline" || path === "/skills" || path.startsWith("/boards/");
  const frame = independent ? (
    <main id="main-content">{children}</main>
  ) : (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header />
      <main className="flex-1 pt-14">{children}</main>
      <Footer />
    </div>
  );
  return (
    <>
      {frame}
      <link rel="stylesheet" href="/avatar.css?v=2" />
      <Script
        src="/avatar.js?v=2"
        strategy="afterInteractive"
        data-aw-avatar="1"
        data-site="resume"
        data-api={avatarApi}
      />
    </>
  );
}
