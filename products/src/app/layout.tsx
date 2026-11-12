import type { Metadata } from "next";
import { productOrigin } from "@/lib/origins";
import "./products.css";
import "./portfolio.css";

export const metadata: Metadata = {
  title: {
    default: "产品与创造",
    template: "%s | 邱斌",
  },
  description: "邱斌的开放项目与产品：探索 AI、知识与创作之间的可能。",
  metadataBase: new URL(productOrigin()),
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
