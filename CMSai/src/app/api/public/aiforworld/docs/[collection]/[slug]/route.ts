import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePublicToken } from "@/lib/public-auth";
import { toPublicDoc } from "@/lib/public-catalog";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ collection: string; slug: string }> }
) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  const { collection, slug } = await params;
  try {
    const doc = await prisma.document.findFirst({
      where: { siteId: "aiforworld", collection, slug, status: "PUBLISHED" },
    });
    if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ doc: toPublicDoc(doc) });
  } catch (err) {
    log("error", "public_doc_failed", { collection, slug, err: String(err) });
    return NextResponse.json({ error: "doc_failed" }, { status: 500 });
  }
}
