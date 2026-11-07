"use server";

import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { log } from "@/lib/logger";
import { mediaPublicPath } from "@/lib/media-list";
import { normalizeMediaKind } from "@/lib/media-kinds";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);
const MAX_BYTES = 8 * 1024 * 1024;

export async function uploadMediaAction(formData: FormData) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const file = formData.get("file");
  const kind = normalizeMediaKind(formData.get("kind"));
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false as const, error: "请选择文件" };
  }
  if (!ALLOWED.has(file.type)) {
    return { ok: false as const, error: "仅支持 jpeg/png/webp/gif/svg" };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false as const, error: "文件超过 8MB" };
  }
  const ext = path.extname(file.name) || ".bin";
  const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(0, 80);
  const bytes = Buffer.from(await file.arrayBuffer());
  const asset = await prisma.mediaAsset.create({
    data: {
      siteId,
      filename: safeName,
      mime: file.type,
      kind,
      path: "",
      size: bytes.length,
    },
  });
  const rel = path.join("storage", "media", `${asset.id}${ext}`);
  fs.writeFileSync(path.join(process.cwd(), rel), bytes);
  await prisma.mediaAsset.update({ where: { id: asset.id }, data: { path: rel } });
  await prisma.auditLog.create({
    data: {
      actor: session.user.name || session.user.id,
      action: "media_upload",
      siteId,
      detail: `${kind} ${safeName} ${asset.id}`,
    },
  });
  log("info", "media_upload", { siteId, mediaId: asset.id, kind, mime: file.type, size: bytes.length });
  revalidatePath("/media");
  revalidatePath("/creative");
  revalidatePath("/docs");
  return { ok: true as const, id: asset.id, url: mediaPublicPath(asset.id), kind };
}

export async function deleteMediaAction(id: string) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset || asset.siteId !== siteId) return { ok: false as const, error: "素材不存在" };
  const abs = path.join(process.cwd(), asset.path);
  if (asset.path && fs.existsSync(abs)) fs.unlinkSync(abs);
  await prisma.mediaAsset.delete({ where: { id } });
  await prisma.auditLog.create({
    data: {
      actor: session.user.name || session.user.id,
      action: "media_delete",
      siteId,
      detail: id,
    },
  });
  log("info", "media_delete", { siteId, mediaId: id });
  revalidatePath("/media");
  revalidatePath("/creative");
  return { ok: true as const };
}
