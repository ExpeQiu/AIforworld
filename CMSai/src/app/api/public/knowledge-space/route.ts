import { NextResponse } from "next/server";
import { requirePublicToken } from "@/lib/public-auth";
import { loadKnowledgeSpace } from "@/lib/knowledge-space";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = requirePublicToken(request);
  if (denied) return denied;
  try {
    const space = loadKnowledgeSpace();
    return NextResponse.json({ space });
  } catch (err) {
    log("error", "public_knowledge_space_failed", { err: String(err) });
    return NextResponse.json({ error: "knowledge_space_failed" }, { status: 500 });
  }
}
