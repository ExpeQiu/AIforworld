import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePublicToken } from "@/lib/public-auth";
import { sortCatalog, toCatalogItem, type CatalogGroup } from "@/lib/public-catalog";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  const group = new URL(request.url).searchParams.get("group") as CatalogGroup | null;
  try {
    const docs = await prisma.document.findMany({
      where: {
        siteId: "aiforworld",
        status: "PUBLISHED",
        collection: { in: ["hub", "techIP"] },
      },
    });
    let items = sortCatalog(docs.map(toCatalogItem).filter((x): x is NonNullable<typeof x> => Boolean(x)));
    if (group === "hub" || group === "tech-ip") {
      items = items.filter((i) => i.group === group);
    }
    return NextResponse.json({ items });
  } catch (err) {
    log("error", "public_catalog_failed", { err: String(err) });
    return NextResponse.json({ error: "catalog_failed" }, { status: 500 });
  }
}
