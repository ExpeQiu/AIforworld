import { Header } from "@/components/web/Header";
import { Footer } from "@/components/web/Footer";
import { getAboutMeHref, getSiteSettings } from "@/lib/site";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const site = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col bg-[var(--background)]">
      <Header siteName={site.name} aboutMeHref={getAboutMeHref()} />
      <main className="flex-1 pt-14">{children}</main>
      <Footer siteName={site.name} wikiLinks={site.wikiLinks} />
    </div>
  );
}
