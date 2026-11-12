import fs from "fs";
import path from "path";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { MEDIA_KINDS, normalizeMediaKind, type MediaKindId } from "@/lib/media-kinds";
import { mediaPublicPath } from "@/lib/media-url";
import { buildPortalFrontmatter } from "@/lib/portal-frontmatter";
import { saveDocument } from "@/lib/services/documents";
import { getSiteDef } from "@/lib/sites-config";
import type { ServiceError } from "@/lib/services/documents";

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml"]);
const MAX_BYTES = 8 * 1024 * 1024;

export type MediaListItem = {
  id: string;
  filename: string;
  mime: string;
  kind: MediaKindId;
  size: number;
  url: string;
  createdAt: string;
};

export type UploadMediaInput = {
  siteId: string;
  actor: string;
  filename: string;
  mime: string;
  kind?: string;
  bytes: Buffer;
  dryRun?: boolean;
};

function guessMime(filename: string, mime?: string): string {
  if (mime && mime.trim()) return mime.trim();
  const ext = path.extname(filename).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".webp") return "image/webp";
  if (ext === ".gif") return "image/gif";
  if (ext === ".svg") return "image/svg+xml";
  return "application/octet-stream";
}

export async function listMedia(opts: {
  siteId: string;
  kind?: string;
  limit?: number;
}): Promise<MediaListItem[]> {
  const kind = opts.kind ? normalizeMediaKind(opts.kind) : undefined;
  const take = Math.min(Math.max(opts.limit ?? 120, 1), 500);
  const rows = await prisma.mediaAsset.findMany({
    where: { siteId: opts.siteId, ...(kind ? { kind } : {}) },
    orderBy: { createdAt: "desc" },
    take,
  });
  return rows.map((row) => ({
    id: row.id,
    filename: row.filename,
    mime: row.mime,
    kind: normalizeMediaKind(row.kind),
    size: row.size,
    url: mediaPublicPath(row.id),
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function getMedia(
  siteId: string,
  id: string
): Promise<{ ok: true; item: MediaListItem } | ServiceError> {
  const row = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!row || row.siteId !== siteId) {
    return { ok: false, error: "素材不存在", code: "not_found" };
  }
  return {
    ok: true,
    item: {
      id: row.id,
      filename: row.filename,
      mime: row.mime,
      kind: normalizeMediaKind(row.kind),
      size: row.size,
      url: mediaPublicPath(row.id),
      createdAt: row.createdAt.toISOString(),
    },
  };
}

export async function uploadMedia(
  input: UploadMediaInput
): Promise<
  | { ok: true; id: string; url: string; kind: MediaKindId; size: number; dryRun?: boolean }
  | ServiceError
> {
  if (!getSiteDef(input.siteId)) {
    return { ok: false, error: "未知站点", code: "validation" };
  }
  const mime = guessMime(input.filename, input.mime);
  if (!ALLOWED.has(mime)) {
    return { ok: false, error: "仅支持 jpeg/png/webp/gif/svg", code: "validation" };
  }
  if (!input.bytes.length) {
    return { ok: false, error: "空文件", code: "validation" };
  }
  if (input.bytes.length > MAX_BYTES) {
    return { ok: false, error: "文件超过 8MB", code: "validation" };
  }
  const kind = normalizeMediaKind(input.kind);
  const safeName = input.filename.replace(/[^\w.\-]+/g, "_").slice(0, 80) || `upload.${mime.split("/")[1] || "bin"}`;
  if (input.dryRun) {
    return {
      ok: true,
      id: "dry-run",
      url: mediaPublicPath("dry-run"),
      kind,
      size: input.bytes.length,
      dryRun: true,
    };
  }

  const ext = path.extname(safeName) || `.${mime.split("/")[1] || "bin"}`;
  const asset = await prisma.mediaAsset.create({
    data: {
      siteId: input.siteId,
      filename: safeName,
      mime,
      kind,
      path: "",
      size: input.bytes.length,
    },
  });
  const rel = path.join("storage", "media", `${asset.id}${ext}`);
  fs.mkdirSync(path.join(process.cwd(), "storage", "media"), { recursive: true });
  fs.writeFileSync(path.join(process.cwd(), rel), input.bytes);
  await prisma.mediaAsset.update({ where: { id: asset.id }, data: { path: rel } });
  await prisma.auditLog.create({
    data: {
      actor: input.actor,
      action: "media_upload",
      siteId: input.siteId,
      detail: `${kind} ${safeName} ${asset.id}`,
    },
  });
  log("info", "media_upload", {
    siteId: input.siteId,
    mediaId: asset.id,
    kind,
    mime,
    size: input.bytes.length,
  });
  return { ok: true, id: asset.id, url: mediaPublicPath(asset.id), kind, size: input.bytes.length };
}

export async function deleteMedia(opts: {
  siteId: string;
  actor: string;
  id: string;
  dryRun?: boolean;
}): Promise<{ ok: true; id: string; dryRun?: boolean } | ServiceError> {
  const asset = await prisma.mediaAsset.findUnique({ where: { id: opts.id } });
  if (!asset || asset.siteId !== opts.siteId) {
    return { ok: false, error: "素材不存在", code: "not_found" };
  }
  if (opts.dryRun) return { ok: true, id: opts.id, dryRun: true };

  const abs = path.join(process.cwd(), asset.path);
  if (asset.path && fs.existsSync(abs)) fs.unlinkSync(abs);
  await prisma.mediaAsset.delete({ where: { id: opts.id } });
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "media_delete",
      siteId: opts.siteId,
      detail: opts.id,
    },
  });
  log("info", "media_delete", { siteId: opts.siteId, mediaId: opts.id });
  return { ok: true, id: opts.id };
}

export async function publishMediaToCreative(opts: {
  siteId: string;
  actor: string;
  id: string;
  dryRun?: boolean;
}): Promise<
  | { ok: true; documentId: string; slug: string; title: string; dryRun?: boolean }
  | ServiceError
> {
  const def = getSiteDef(opts.siteId);
  if (def?.kind !== "portal") {
    return { ok: false, error: "仅门户可将素材发布到创意", code: "validation" };
  }
  const asset = await prisma.mediaAsset.findUnique({ where: { id: opts.id } });
  if (!asset || asset.siteId !== opts.siteId) {
    return { ok: false, error: "素材不存在", code: "not_found" };
  }

  const stem = asset.filename.replace(/\.[^.]+$/, "") || `media-${asset.id.slice(-6)}`;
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
      where: { siteId_collection_slug: { siteId: opts.siteId, collection: "media", slug } },
      select: { id: true },
    })
  ) {
    n += 1;
    slug = `${baseSlug.slice(0, 50)}-${n}`;
  }

  const title = stem;
  const image = mediaPublicPath(asset.id);
  if (opts.dryRun) {
    return { ok: true, documentId: "dry-run", slug, title, dryRun: true };
  }

  const frontmatter = buildPortalFrontmatter({
    title,
    slug,
    collection: "media",
    summary: `来自媒体库 · ${normalizeMediaKind(asset.kind)}`,
    image,
  });

  const saved = await saveDocument({
    siteId: opts.siteId,
    actor: opts.actor,
    input: {
      title,
      slug,
      body: `![${title}](${image})\n`,
      status: "DRAFT",
      frontmatter,
    },
  });
  if (!saved.ok) return saved;

  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "media_publish_creative",
      siteId: opts.siteId,
      detail: `mediaId=${opts.id} doc=${saved.id} slug=${slug}`,
    },
  });
  log("info", "media_publish_creative", {
    siteId: opts.siteId,
    mediaId: opts.id,
    documentId: saved.id,
    slug,
  });
  return { ok: true, documentId: saved.id, slug, title };
}

export function mediaKindIds(): string[] {
  return MEDIA_KINDS.map((k) => k.id);
}
