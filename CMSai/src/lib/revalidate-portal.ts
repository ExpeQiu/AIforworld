import { log } from "@/lib/logger";

/** 按门户集合推断需要刷新的前台路径 */
export function portalPathsForCollection(collection?: string): string[] {
  if (collection === "articleSeries" || collection === "articles") {
    return ["/", "/articles", "/techIP"];
  }
  if (collection === "hub" || collection === "techIP") {
    return ["/", "/hub", "/techIP"];
  }
  if (collection === "media" || collection === "docs") {
    return ["/", "/media"];
  }
  return ["/"];
}

export async function revalidatePortal(paths: string[] = ["/"]) {
  const url = process.env.PORTAL_REVALIDATE_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (!url || !secret) return;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-revalidate-secret": secret,
      },
      body: JSON.stringify({ paths }),
    });
    log("info", "portal_revalidate", { status: res.status, paths });
  } catch (err) {
    log("warn", "portal_revalidate_failed", { err: String(err) });
  }
}
