import { NextResponse } from "next/server";
import { loadAgentManifest } from "@/lib/agent/manifest";
import { agentActorFromRequest, guardAgentRequest, jsonAgentResult } from "@/lib/agent/http";
import { failResult, okResult } from "@/lib/agent/types";
import { appendAgentAudit } from "@/lib/agent/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = guardAgentRequest(request);
  if (blocked) return blocked;
  const actor = agentActorFromRequest(request);
  try {
    const manifest = loadAgentManifest();
    appendAgentAudit({ command: "manifest", actor, channel: "http", ok: true });
    return jsonAgentResult(okResult("manifest", manifest));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    appendAgentAudit({ command: "manifest", actor, channel: "http", ok: false, error: message });
    return NextResponse.json(failResult("manifest", message, "unknown"), { status: 500 });
  }
}
