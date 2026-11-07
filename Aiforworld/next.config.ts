import path from "node:path";
import type { NextConfig } from "next";

function cmsImagePattern() {
  try {
    const url = new URL(process.env.CMS_API_URL || "http://127.0.0.1:3020");
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: "/api/public/media/**",
    };
  } catch {
    return {
      protocol: "http" as const,
      hostname: "127.0.0.1",
      port: "3020",
      pathname: "/api/public/media/**",
    };
  }
}

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR || ".next",
  output: "standalone",
  outputFileTracingRoot: path.join(__dirname),
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      cmsImagePattern(),
    ],
  },
  async redirects() {
    return [
      {
        source: "/space",
        destination: "/articles",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
