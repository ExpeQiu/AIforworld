import type { Metadata } from "next";
import { AuthProvider } from "@/components/admin/AuthProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "CMSai",
  description: "Aiforworld 与三 Wiki 多站内容后台",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
