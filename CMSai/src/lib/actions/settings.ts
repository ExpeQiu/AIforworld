"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { DEFAULT_PORTAL_SETTINGS, type PortalSettings } from "@/lib/portal-defaults";
import { ensurePortalSettings } from "@/lib/ensure-portal";
import { revalidatePortal } from "@/lib/revalidate-portal";
import { log } from "@/lib/logger";

export async function saveSiteSettingsAction(input: PortalSettings) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") {
    return { ok: false as const, error: "仅门户可编辑品牌设置" };
  }
  const current = await ensurePortalSettings(siteId);
  const name = input.name.trim() || DEFAULT_PORTAL_SETTINGS.name;
  await prisma.siteSettings.update({
    where: { siteId },
    data: {
      name,
      slogan: input.slogan.trim(),
      description: input.description.trim(),
      keywords: JSON.stringify(input.keywords.filter(Boolean)),
      heroCtas: JSON.stringify(input.heroCtas.filter((c) => c.label && c.href)),
      wikiLinks: JSON.stringify(input.wikiLinks.filter((w) => w.key && w.label)),
      hubSections: JSON.stringify(
        input.hubSections?.length ? input.hubSections : current.hubSections
      ),
    },
  });
  await prisma.auditLog.create({
    data: {
      actor: session.user.name || session.user.id,
      action: "settings_update",
      siteId,
      detail: `name=${name}`,
    },
  });
  log("info", "settings_update", { siteId });
  revalidatePath("/sites");
  await revalidatePortal(["/", "/hub", "/map", "/media"]);
  return { ok: true as const };
}
