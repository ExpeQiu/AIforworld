import { cookies } from "next/headers";
import { DEFAULT_SITE_ID, getSiteDef, type SiteId } from "@/lib/sites-config";
import { prisma } from "@/lib/prisma";

export const SITE_COOKIE = "cmsai-site";

export async function getCurrentSiteId(): Promise<SiteId> {
  const jar = await cookies();
  const raw = jar.get(SITE_COOKIE)?.value;
  if (raw && getSiteDef(raw)) return raw as SiteId;
  return DEFAULT_SITE_ID;
}

export async function getCurrentSite() {
  const siteId = await getCurrentSiteId();
  const site = await prisma.site.findUnique({ where: { id: siteId } });
  return site ?? (await prisma.site.findUnique({ where: { id: DEFAULT_SITE_ID } }));
}
