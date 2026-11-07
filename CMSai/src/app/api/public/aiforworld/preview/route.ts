import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePublicToken } from "@/lib/public-auth";
import { verifyPreviewToken } from "@/lib/preview-token";
import { toPublicDoc } from "@/lib/public-catalog";
import { portalHref } from "@/lib/portal-defaults";
import { asRecord, str } from "@/lib/utils";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  const token = new URL(request.url).searchParams.get("preview") || "";
  const payload = verifyPreviewToken(token);
  if (!payload || payload.siteId !== "aiforworld") {
    return NextResponse.json({ error: "invalid_preview" }, { status: 403 });
  }
  try {
    const doc = await prisma.document.findFirst({
      where: {
        siteId: "aiforworld",
        collection: payload.collection,
        slug: payload.slug,
      },
    });
    if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });
    log("info", "public_preview", { slug: doc.slug, collection: doc.collection });
    const fm = asRecord(doc.frontmatter);
    return NextResponse.json({
      doc: toPublicDoc(doc),
      href: portalHref(doc.collection, doc.slug, { series: str(fm.series) || undefined }),
    });
  } catch (err) {
    log("error", "public_preview_failed", { err: String(err) });
    return NextResponse.json({ error: "preview_failed" }, { status: 500 });
  }
}
