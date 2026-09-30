import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSiteUrl } from "@/lib/utils";
import "./globals.css";

const display = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
});

const mono = IBM_Plex_Mono({
  variable: "--font-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "个人履历",
    template: "%s | 个人履历",
  },
  description: "一人公司六项能力：判断、产品、交付、分发、系统、经营。行业经验单独成领域。",
  metadataBase: new URL(getSiteUrl()),
  alternates: { canonical: "/" },
  openGraph: {
    title: "个人履历",
    description: "一人公司六项能力：判断、产品、交付、分发、系统、经营。行业经验单独成领域。",
    locale: "zh_CN",
    type: "website",
    url: "/",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className={`${display.variable} ${mono.variable} antialiased`}>
        <div className="flex min-h-screen flex-col bg-[var(--background)]">
          <Header />
          <main className="flex-1 pt-14">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
