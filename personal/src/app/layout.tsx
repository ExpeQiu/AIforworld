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
    default: "邱斌 | AI 企业解决方案专家",
    template: "%s | 邱斌",
  },
  description: "以行业理解和 AI 应用全链路能力帮助企业解决业务问题，连接业务诊断、方案设计、产品自研、系统集成与落地。",
  metadataBase: new URL(getSiteUrl()),
  alternates: { canonical: "/" },
  openGraph: {
    title: "邱斌 | AI 企业解决方案专家",
    description: "以行业理解和 AI 应用全链路能力帮助企业解决业务问题，连接业务诊断、方案设计、产品自研、系统集成与落地。",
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
