"use server";

import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { portalHref } from "@/lib/portal-defaults";
import { portalPublicUrl, signPreviewToken } from "@/lib/preview-token";

export async function createPreviewLinkAction(input: {
  collection: string;
  slug: string;
  status: string;
  series?: string;
}) {
  await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const base = portalPublicUrl();
  const href = portalHref(input.collection, input.slug, { series: input.series });
  if (input.status === "PUBLISHED") {
    return { ok: true as const, url: `${base}${href}` };
  }
  const token = signPreviewToken({
    siteId,
    collection: input.collection,
    slug: input.slug,
  });
  return { ok: true as const, url: `${base}/preview?token=${encodeURIComponent(token)}` };
}
