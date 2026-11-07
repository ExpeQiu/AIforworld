"use server";

import fs from "fs";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { log } from "@/lib/logger";
import { mediaPublicPath } from "@/lib/media-url";
import { normalizeMediaKind } from "@/lib/media-kinds";
import { buildPortalFrontmatter } from "@/lib/portal-frontmatter";
import { saveDocument } from "@/lib/services/documents";
import { getSiteDef } from "@/lib/sites-config";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);
const MAX_BYTES = 8 * 1024 * 1024;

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
  const absDir = path.join(process.cwd(), "storage", "media");
  fs.mkdirSync(absDir, { recursive: true });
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
  revalidateMediaPaths();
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
  revalidateMediaPaths();
  return { ok: true as const };
}

/** 门户：把媒体库文件生成为创意集合 media 文档草稿 */
export async function publishMediaToCreativeAction(mediaId: string) {
  const session = await requireAdminSession();
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (def?.kind !== "portal") {
    return { ok: false as const, error: "仅门户可将素材发布到创意" };
  }
  const asset = await prisma.mediaAsset.findUnique({ where: { id: mediaId } });
  if (!asset || asset.siteId !== siteId) {
    return { ok: false as const, error: "素材不存在" };
  }

  const stem = asset.filename.replace(/\.[^.]+$/, "") || `media-${asset.id.slice(-6)}`;
  // 门户 slug 仅允许 [a-z0-9-]
  const baseSlug =
    stem
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || `media-${asset.id.slice(-8).toLowerCase()}`;

  let slug = baseSlug;
  let n = 0;
  while (
    await prisma.document.findUnique({
      where: { siteId_collection_slug: { siteId, collection: "media", slug } },
      select: { id: true },
    })
  ) {
    n += 1;
    slug = `${baseSlug.slice(0, 50)}-${n}`;
  }

  const title = stem;
  const image = mediaPublicPath(asset.id);
  const frontmatter = buildPortalFrontmatter({
    title,
    slug,
    collection: "media",
    summary: `来自媒体库 · ${normalizeMediaKind(asset.kind)}`,
    image,
  });

  const actor = session.user.name || session.user.id;
  const saved = await saveDocument({
    siteId,
    actor,
    input: {
      title,
      slug,
      body: `![${title}](${image})\n`,
      status: "DRAFT",
      frontmatter,
    },
  });
  if (!saved.ok) {
    return { ok: false as const, error: saved.error };
  }

  await prisma.auditLog.create({
    data: {
      actor,
      action: "media_publish_creative",
      siteId,
      detail: `mediaId=${mediaId} doc=${saved.id} slug=${slug}`,
    },
  });
  log("info", "media_publish_creative", { siteId, mediaId, documentId: saved.id, slug });
  revalidateMediaPaths();
  return {
    ok: true as const,
    documentId: saved.id,
    slug,
    title,
  };
}
