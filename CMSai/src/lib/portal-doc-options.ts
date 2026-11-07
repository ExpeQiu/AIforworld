import { prisma } from "@/lib/prisma";

export async function loadPortalDocOptions(siteId: string) {
  const [seriesOptions, techIpOptions] = await Promise.all([
    prisma.document.findMany({
      where: { siteId, collection: "articleSeries" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId, collection: "techIP" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
  ]);
  return { seriesOptions, techIpOptions };
}
