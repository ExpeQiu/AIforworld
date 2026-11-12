import type { Metadata } from "next";
import Script from "next/script";
import { productOrigin } from "@/lib/origins";
import "./products.css";
import "./portfolio.css";

const avatarApi =
  process.env.NEXT_PUBLIC_AVATAR_API_URL ||
  (process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:3010/api/avatar/chat"
    : "https://www.aiforworld.cn/api/avatar/chat");

export const metadata: Metadata = {
  title: {
    default: "产品与创造",
    template: "%s | Qbin",
  },
  description: "Qbin的开放项目与产品：探索 AI、知识与创作之间的可能。",
  metadataBase: new URL(productOrigin()),
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        {children}
        <link rel="stylesheet" href="/avatar.css?v=2" />
        <Script
          src="/avatar.js?v=2"
          strategy="afterInteractive"
          data-aw-avatar="1"
          data-site="products"
          data-api={avatarApi}
        />
      </body>
    </html>
  );
}
