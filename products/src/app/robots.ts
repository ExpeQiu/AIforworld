import type { MetadataRoute } from "next";
import { productOrigin } from "@/lib/origins";

export default function robots(): MetadataRoute.Robots {
  const base = productOrigin();
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
