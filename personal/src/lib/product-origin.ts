function strip(url: string) {
  return url.replace(/\/$/, "");
}

/** 产品站根地址。本地默认 3012，生产默认 pd.aiforworld.cn。 */
export function productPublicOrigin() {
  const configured = process.env.NEXT_PUBLIC_PRODUCT_URL || process.env.PRODUCT_PUBLIC_URL;
  if (configured) return strip(configured);
  return process.env.NODE_ENV === "production"
    ? "https://pd.aiforworld.cn"
    : "http://127.0.0.1:3012";
}

export function productPublicHref(slug?: string) {
  const origin = productPublicOrigin();
  if (!slug) return origin;
  return `${origin}/${slug}`;
}
