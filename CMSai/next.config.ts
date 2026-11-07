import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  serverExternalPackages: ["@prisma/client", "prisma", "@modelcontextprotocol/sdk"],
  // CLI 独立入口，不参与 Next 页面类型检查
  eslint: {
    ignoreDuringBuilds: true,
  },
};
