import path from "node:path";
import type { NextConfig } from "next";

function productOrigin() {
  const configured = process.env.NEXT_PUBLIC_PRODUCT_URL || process.env.PRODUCT_PUBLIC_URL;
  if (configured) return configured.replace(/\/$/, "");
  return process.env.NODE_ENV === "production" ? "https://pd.aiforworld.cn" : "http://127.0.0.1:3012";
}

const products = productOrigin();

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname),
  async redirects() {
    return [
      { source: "/products", destination: `${products}/`, permanent: true },
      { source: "/products/:slug", destination: `${products}/:slug`, permanent: true },
    ];
  },
};

export default nextConfig;
