"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { exportSiteDocuments } from "@/lib/export-content";
import { importSiteContent } from "@/lib/import-content";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";

export async function exportCurrentSiteAction(form: { includeDraft: boolean; runVerify: boolean }) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  try {
    const result = await exportSiteDocuments({
      siteId,
      includeDraft: form.includeDraft,
      runVerify: form.runVerify,
      actor: session.user.name || session.user.id,
    });
    revalidatePath("/export");
    return { ok: true as const, ...result };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function importCurrentSiteAction(overwrite = false) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const result = await importSiteContent(siteId, overwrite);
  await prisma.auditLog.create({
    data: {
      actor: session.user.name || session.user.id,
      action: "import",
      siteId,
      detail: `imported=${result.imported} skipped=${result.skipped} overwrite=${overwrite}`,
    },
  });
  log("info", "import_action", result);
  revalidatePath("/");
  revalidatePath("/docs");
  return { ok: true as const, ...result };
}
