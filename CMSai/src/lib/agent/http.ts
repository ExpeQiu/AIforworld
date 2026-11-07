import { NextResponse } from "next/server";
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

export function guardAgentRequest(request: Request): NextResponse | null {
  if (!clientIpAllowed(clientIpFromRequest(request))) {
    return NextResponse.json(
      failResult("auth", "来源 IP 不在 CMS_AGENT_ALLOW_CIDRS 允许列表", "forbidden"),
      { status: 403 }
    );
  }
  const auth = assertAgentToken(extractAgentToken(request));
  if (!auth.ok) {
    return NextResponse.json(failResult("auth", auth.error, auth.code), {
      status: httpStatusFor(failResult("auth", auth.error, auth.code)),
    });
  }
  return null;
}

export function agentActorFromRequest(request: Request): string {
  return extractAgentActor(request, "agent:http");
}

export function jsonAgentResult(result: AgentResult): NextResponse {
  return NextResponse.json(result, { status: httpStatusFor(result) });
}
