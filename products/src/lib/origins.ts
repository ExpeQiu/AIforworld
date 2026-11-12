function strip(url: string) {
  return url.replace(/\/$/, "");
}

/** 履历站根地址。本地默认 3011，生产默认 qiubin。 */
export function resumeOrigin() {
  const configured = process.env.NEXT_PUBLIC_RESUME_URL || process.env.RESUME_PUBLIC_URL;
  if (configured) return strip(configured);
  return process.env.NODE_ENV === "production"
    ? "https://qiubin.aiforworld.cn"
    : "http://127.0.0.1:3011";
}

export function resumeHref(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${resumeOrigin()}${normalized === "/" ? "" : normalized}` || resumeOrigin();
}

/** 产品站根地址。 */
export function productOrigin() {
  const configured = process.env.NEXT_PUBLIC_SITE_URL || process.env.PRODUCT_PUBLIC_URL;
  if (configured) return strip(configured);
  return process.env.NODE_ENV === "production"
    ? "https://pd.aiforworld.cn"
    : "http://127.0.0.1:3012";
}
