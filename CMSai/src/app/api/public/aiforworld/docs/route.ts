import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePublicToken } from "@/lib/public-auth";
import { toPublicDoc } from "@/lib/public-catalog";
import { PORTAL_COLLECTIONS } from "@/lib/content-path";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  const collection = new URL(request.url).searchParams.get("collection") || "";
  if (collection && !(PORTAL_COLLECTIONS as readonly string[]).includes(collection)) {
    return NextResponse.json({ error: "invalid_collection" }, { status: 400 });
  }
  try {
    const docs = await prisma.document.findMany({
      where: {
        siteId: "aiforworld",
        status: "PUBLISHED",
        ...(collection ? { collection } : {}),
      },
      orderBy: { updatedAt: "desc" },
    });
    return NextResponse.json({
      items: docs.map(toPublicDoc).sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug)),
    });
  } catch (err) {
    log("error", "public_docs_failed", { err: String(err) });
    return NextResponse.json({ error: "docs_failed" }, { status: 500 });
  }
}
