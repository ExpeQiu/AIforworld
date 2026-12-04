import { NextResponse } from "next/server";
import { isWikiSiteId } from "@/lib/sites-config";
import { log } from "@/lib/logger";
import {
  assertAgentToken,
  clientIpAllowed,
  extractAgentActor,
  extractAgentToken,
} from "./auth";
import { failResult, httpStatusFor, type AgentResult } from "./types";

export function clientIpFromRequest(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || null;
  return request.headers.get("x-real-ip");
}

export type AgentGuard =
  | { ok: true; siteId: string; allowDestructive: boolean }
  | { ok: false; response: NextResponse };

export function guardAgentRequest(request: Request, expectedSiteId?: string): AgentGuard {
  if (expectedSiteId && !isWikiSiteId(expectedSiteId)) {
    const result = failResult("auth", `未知 Wiki ${expectedSiteId}`, "not_found");
    return { ok: false, response: NextResponse.json(result, { status: 404 }) };
  }
  const auth = assertAgentToken(extractAgentToken(request));
  if (!auth.ok) {
    const result = failResult("auth", auth.error, auth.code);
    return { ok: false, response: NextResponse.json(result, { status: httpStatusFor(result) }) };
  }
  if (expectedSiteId && auth.match.siteId !== expectedSiteId) {
    log("warn", "wiki_mcp_site_mismatch", { urlSite: expectedSiteId, tokenSite: auth.match.siteId });
    const result = failResult("auth", `该地址只接受 ${expectedSiteId} 的 Token`, "forbidden");
    return { ok: false, response: NextResponse.json(result, { status: 403 }) };
  }
  if (!clientIpAllowed(clientIpFromRequest(request), auth.match.allowCidrs)) {
    const result = failResult("auth", "来源 IP 不在该 Wiki 的允许列表", "forbidden");
    return { ok: false, response: NextResponse.json(result, { status: 403 }) };
  }
  return { ok: true, siteId: auth.match.siteId, allowDestructive: auth.match.allowDestructive };
}

export function agentActorFromRequest(request: Request): string {
  return extractAgentActor(request, "agent:http");
}

export function jsonAgentResult(result: AgentResult): NextResponse {
  return NextResponse.json(result, { status: httpStatusFor(result) });
}
