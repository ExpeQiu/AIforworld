import Script from "next/script";
import { Header } from "@/components/web/Header";
import { Footer } from "@/components/web/Footer";
import { getAboutMeHref, getProductsHref, getSiteSettings } from "@/lib/site";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteSettings();
  const productsHref = getProductsHref();
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header
        siteName={site.name}
        aboutMeHref={getAboutMeHref()}
        productsHref={productsHref}
      />
      <main className="flex-1 pt-14">{children}</main>
      <Footer siteName={site.name} wikiLinks={site.wikiLinks} productsHref={productsHref} />
      <link rel="stylesheet" href="/avatar.css?v=2" />
      <Script
        src="/avatar.js?v=2"
        strategy="afterInteractive"
        data-aw-avatar="1"
        data-site="aiforworld"
        data-api="/api/avatar/chat"
      />
    </div>
  );
}
