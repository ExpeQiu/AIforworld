"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/session";
import { getSiteDef } from "@/lib/sites-config";
import { SITE_COOKIE } from "@/lib/site-context";

export async function setCurrentSiteAction(siteId: string) {
  await requireAdminSession();
  if (!getSiteDef(siteId)) {
    return { ok: false, error: "未知站点" };
  }
  const jar = await cookies();
  jar.set(SITE_COOKIE, siteId, { path: "/", httpOnly: true, sameSite: "lax" });
  revalidatePath("/", "layout");
  return { ok: true };
}
