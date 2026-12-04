import { NextResponse } from "next/server";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { appendAgentAudit } from "./audit";
import { dispatchAgentCommand } from "./dispatch";
import { agentActorFromRequest, guardAgentRequest, jsonAgentResult } from "./http";
import { getAgentJob } from "./jobs";
import { loadAgentManifest } from "./manifest";
import { createCmsaiMcpServer } from "./mcp-tools";
import { failResult, okResult, type AgentParams } from "./types";

export async function handleWikiMcp(request: Request, siteId: string): Promise<Response> {
  const guard = guardAgentRequest(request, siteId);
  if (!guard.ok) return guard.response;

  const actor = extractActor(request);
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });
  const server = createCmsaiMcpServer({
    channel: "mcp",
    actor,
    authorizedSiteId: guard.siteId,
    allowDestructive: guard.allowDestructive,
  });
  await server.connect(transport);
  try {
    return await transport.handleRequest(request);
  } finally {
    await transport.close().catch(() => undefined);
    await server.close().catch(() => undefined);
  }
}

function extractActor(request: Request): string {
  return agentActorFromRequest(request).replace(/^agent:http$/, "agent:mcp");
}

export async function handleWikiCommand(request: Request, siteId: string, name: string): Promise<Response> {
  const guard = guardAgentRequest(request, siteId);
  if (!guard.ok) return guard.response;
  if (!name) return jsonAgentResult(failResult("command", "缺少命令名", "validation"));

  let body: AgentParams = {};
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try {
      const parsed = await request.json();
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        body = parsed as AgentParams;
      }
    } catch {
      return jsonAgentResult(failResult(name, "请求体 JSON 无效", "validation"));
    }
  }
  if (body.site && body.site !== siteId) {
    return jsonAgentResult(failResult(name, `该地址只接受 site=${siteId}`, "forbidden"));
  }
  body.site = siteId;

  const demo =
    body.demo === true ||
    body.demo === "true" ||
    new URL(request.url).searchParams.get("demo") === "1";

  const result = await dispatchAgentCommand(name, body, {
    channel: "http",
    actor: agentActorFromRequest(request),
    demo,
    confirm: body.confirm === true || body.confirm === "true",
    authorizedSiteId: guard.siteId,
    allowDestructive: guard.allowDestructive,
  });
  return jsonAgentResult(result);
}

export async function handleWikiManifest(request: Request, siteId: string): Promise<Response> {
  const guard = guardAgentRequest(request, siteId);
  if (!guard.ok) return guard.response;
  const actor = agentActorFromRequest(request);
  try {
    const manifest = loadAgentManifest();
    appendAgentAudit({ command: "manifest", actor, channel: "http", ok: true, siteId });
    return jsonAgentResult(okResult("manifest", manifest));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    appendAgentAudit({ command: "manifest", actor, channel: "http", ok: false, error: message, siteId });
    return NextResponse.json(failResult("manifest", message, "unknown"), { status: 500 });
  }
}

export async function handleWikiJob(request: Request, siteId: string, id: string): Promise<Response> {
  const guard = guardAgentRequest(request, siteId);
  if (!guard.ok) return guard.response;
  const job = getAgentJob(id);
  const actor = agentActorFromRequest(request);
  if (job && job.siteId !== guard.siteId) {
    appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: false, jobId: id, siteId });
    return jsonAgentResult(failResult("jobs-get", `Token 仅授权 ${guard.siteId}`, "forbidden"));
  }
  if (!job) {
    appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: false, jobId: id, siteId });
    return jsonAgentResult(failResult("jobs-get", `任务不存在：${id}`, "not_found"));
  }
  appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: true, jobId: id, status: job.status, siteId });
  return jsonAgentResult(okResult("jobs-get", job));
}
