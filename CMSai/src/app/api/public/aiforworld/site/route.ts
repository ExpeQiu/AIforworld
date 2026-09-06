import { NextResponse } from "next/server";
import { requirePublicToken } from "@/lib/public-auth";
import { ensurePortalSettings } from "@/lib/ensure-portal";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  try {
    const site = await ensurePortalSettings();
    return NextResponse.json({ site });
  } catch (err) {
    log("error", "public_site_failed", { err: String(err) });
    return NextResponse.json({ error: "site_failed" }, { status: 500 });
  }
}
