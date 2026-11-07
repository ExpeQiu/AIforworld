/** @type {import('next').NextConfig} */
const rawBase = (process.env.CMS_BASE_PATH || "").trim().replace(/\/$/, "");
const basePath = rawBase || undefined;

console.log(
  `[next.config] CMS_BASE_PATH=${process.env.CMS_BASE_PATH || ""} → basePath=${basePath || "(none)"} distDir=${process.env.NEXT_DIST_DIR || ".next"}`
);

const nextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  ...(basePath ? { basePath } : {}),
  serverExternalPackages: ["@prisma/client", "prisma", "@modelcontextprotocol/sdk"],
  eslint: {
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
