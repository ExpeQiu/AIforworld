import { log } from "@/lib/logger";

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
