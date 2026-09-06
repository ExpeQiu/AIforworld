import { prisma } from "@/lib/prisma";

export function mediaPublicPath(id: string): string {
  return `/api/public/media/${id}`;
}

export async function listSiteMedia(siteId: string) {
  const rows = await prisma.mediaAsset.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
    take: 80,
  });
  return rows.map((row) => ({
    id: row.id,
    filename: row.filename,
    mime: row.mime,
    size: row.size,
    url: mediaPublicPath(row.id),
    createdAt: row.createdAt.toISOString(),
  }));
}
