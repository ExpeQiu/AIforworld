import path from "node:path";
import type { NextConfig } from "next";

type ImagePattern = {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
};

/** 从 CMS_API_URL 推导 remotePatterns（含 /cmsai basePath） */
function cmsImagePatternFromApiUrl(): ImagePattern {
  try {
    const url = new URL(process.env.CMS_API_URL || "http://127.0.0.1:3020");
    const basePath = url.pathname.replace(/\/$/, "");
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      ...(url.port ? { port: url.port } : {}),
      pathname: `${basePath}/api/public/media/**`.replace(/\/{2,}/g, "/"),
    };
  } catch {
    return {
      protocol: "http",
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
      cmsImagePatternFromApiUrl(),
      // 媒体库图片走公网 hostname 回源：门户与 CMSai 同域不同端口，
      // next/image 的优化器需能按公网 URL 取图（/cmsai 由 nginx 反代到 CMSai）
      {
        protocol: "https",
        hostname: "www.aiforworld.cn",
        pathname: "/cmsai/api/public/media/**",
      },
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
