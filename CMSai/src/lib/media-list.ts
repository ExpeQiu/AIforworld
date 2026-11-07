import { prisma } from "@/lib/prisma";
import { normalizeMediaKind } from "@/lib/media-kinds";
import { mediaPublicPath } from "@/lib/media-url";

export { mediaPublicPath, mediaDisplayUrl } from "@/lib/media-url";

export async function listSiteMedia(siteId: string) {
  const rows = await prisma.mediaAsset.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    take: 120,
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
