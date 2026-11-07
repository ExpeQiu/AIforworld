/** 与 next.config basePath 对齐；客户端用 NEXT_PUBLIC_CMS_BASE_PATH */
export function cmsBasePath(): string {
  const raw =
    (typeof process !== "undefined" &&
      (process.env.NEXT_PUBLIC_CMS_BASE_PATH || process.env.CMS_BASE_PATH)) ||
    "";
  const trimmed = raw.trim().replace(/\/$/, "");
  return trimmed || "";
}

/** next-auth/react SessionProvider / fetch 用的 API 前缀 */
export function nextAuthBasePath(): string {
  const base = cmsBasePath();
  return base ? `${base}/api/auth` : "/api/auth";
}

export function withBasePath(path: string): string {
  const base = cmsBasePath();
  if (!path.startsWith("/")) return path;
  if (!base) return path;
  if (path === base || path.startsWith(`${base}/`)) return path;
  return `${base}${path}`;
}
