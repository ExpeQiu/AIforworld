"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import {
  deleteDocuments,
  restoreVersion,
  saveDocument,
  setDocumentsStatus,
  type DocumentInput,
} from "@/lib/services/documents";
import type { DocumentStatus } from "@/lib/utils";

export type { DocumentInput };

async function actorName() {
  const session = await requireAdminSession();
  return session.user.name || session.user.id;
}

export async function saveDocumentAction(input: DocumentInput) {
  const actor = await actorName();
  const siteId = await getCurrentSiteId();
  const result = await saveDocument({ siteId, actor, input });
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidatePath("/docs");
  revalidatePath(`/docs/${result.id}`);
  return { ok: true as const, id: result.id };
}

export async function setDocumentsStatusAction(ids: string[], status: DocumentStatus) {
  const actor = await actorName();
  const siteId = await getCurrentSiteId();
  const result = await setDocumentsStatus({ siteId, actor, ids, status });
  if (!result.ok) return result;
  revalidatePath("/docs");
  return { ok: true as const, count: result.count };
}

export async function deleteDocumentsAction(ids: string[]) {
  const actor = await actorName();
  const siteId = await getCurrentSiteId();
  const result = await deleteDocuments({ siteId, actor, ids });
  if (!result.ok) return result;
  revalidatePath("/docs");
  return { ok: true as const, count: result.count };
}

export async function restoreVersionAction(documentId: string, versionId: string) {
  const actor = await actorName();
  const siteId = await getCurrentSiteId();
  const result = await restoreVersion({ siteId, actor, documentId, versionId });
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidatePath(`/docs/${documentId}`);
  revalidatePath("/docs");
  return { ok: true as const };
}
