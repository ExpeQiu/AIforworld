"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import {
  deleteMedia,
  publishMediaToCreative,
  uploadMedia,
} from "@/lib/services/media";
import { normalizeMediaKind } from "@/lib/media-kinds";

function revalidateMediaPaths() {
  revalidatePath("/media");
  revalidatePath("/creative");
  revalidatePath("/docs");
  revalidatePath("/hub");
  revalidatePath("/content");
}

export async function uploadMediaAction(formData: FormData) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const file = formData.get("file");
  const kind = normalizeMediaKind(formData.get("kind"));
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false as const, error: "请选择文件" };
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  const result = await uploadMedia({
    siteId,
    actor: session.user.name || session.user.id,
    filename: file.name,
    mime: file.type,
    kind,
    bytes,
  });
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidateMediaPaths();
  return { ok: true as const, id: result.id, url: result.url, kind: result.kind };
}

export async function deleteMediaAction(id: string) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const result = await deleteMedia({
    siteId,
    actor: session.user.name || session.user.id,
    id,
  });
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidateMediaPaths();
  return { ok: true as const };
}

/** 门户：把媒体库文件生成为创意集合 media 文档草稿 */
export async function publishMediaToCreativeAction(mediaId: string) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const result = await publishMediaToCreative({
    siteId,
    actor: session.user.name || session.user.id,
    id: mediaId,
  });
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidateMediaPaths();
  return {
    ok: true as const,
    documentId: result.documentId,
    slug: result.slug,
    title: result.title,
  };
}
