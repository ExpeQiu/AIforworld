import type { Metadata } from "next";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import { SiteFrame } from "@/components/SiteFrame";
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
    default: "Qbin | AI 企业解决方案专家",
    template: "%s | Qbin",
  },
  description: "以行业理解和 AI 应用全链路能力帮助企业解决业务问题，连接业务诊断、方案设计、产品自研、系统集成与落地。",
  metadataBase: new URL(getSiteUrl()),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Qbin | AI 企业解决方案专家",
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
        <SiteFrame>{children}</SiteFrame>
      </body>
    </html>
  );
}
