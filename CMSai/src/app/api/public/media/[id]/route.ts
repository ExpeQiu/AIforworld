import fs from "fs";
import path from "path";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const asset = await prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) return NextResponse.json({ error: "not_found" }, { status: 404 });
    const abs = path.isAbsolute(asset.path)
      ? asset.path
      : path.join(process.cwd(), asset.path);
    if (!fs.existsSync(abs)) {
      return NextResponse.json({ error: "missing_file" }, { status: 404 });
    }
    const buf = fs.readFileSync(abs);
    return new NextResponse(new Uint8Array(buf), {
      headers: {
        "content-type": asset.mime,
        "cache-control": "public, max-age=86400",
        "content-length": String(buf.length),
      },
    });
  } catch (err) {
    log("error", "public_media_failed", { id, err: String(err) });
    return NextResponse.json({ error: "media_failed" }, { status: 500 });
  }
}
