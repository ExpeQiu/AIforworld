import { prisma } from "@/lib/prisma";

export async function loadResumeDocOptions(siteId: string) {
  const [skillOptions, boardOptions, productOptions, stageOptions] = await Promise.all([
    prisma.document.findMany({
      where: { siteId, collection: "skills" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId, collection: "boards" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId, collection: "products" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId, collection: "stages" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
  ]);
  return { skillOptions, boardOptions, productOptions, stageOptions };
}

export async function loadProductDocOptions(siteId: string) {
  const [skillOptions, productOptions] = await Promise.all([
    prisma.document.findMany({
      where: { siteId: "resume", collection: "skills" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
    prisma.document.findMany({
      where: { siteId, collection: "products" },
      select: { slug: true, title: true },
      orderBy: { slug: "asc" },
    }),
  ]);
  return { skillOptions, boardOptions: [], productOptions, stageOptions: [] };
}
