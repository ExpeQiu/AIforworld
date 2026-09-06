import { NextResponse } from "next/server";
import { requirePublicToken } from "@/lib/public-auth";
import { ensurePortalMap, serializeMap } from "@/lib/ensure-portal";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  try {
    const domains = await ensurePortalMap();
    return NextResponse.json(serializeMap(domains));
  } catch (err) {
    log("error", "public_map_failed", { err: String(err) });
    return NextResponse.json({ error: "map_failed" }, { status: 500 });
  }
}
