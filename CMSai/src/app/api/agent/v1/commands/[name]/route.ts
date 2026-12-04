import { dispatchAgentCommand } from "@/lib/agent/dispatch";
import { agentActorFromRequest, guardAgentRequest, jsonAgentResult } from "@/lib/agent/http";
import { failResult, type AgentParams } from "@/lib/agent/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ name: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const guard = guardAgentRequest(request);
  if (!guard.ok) return guard.response;

  const { name } = await ctx.params;
  if (!name) {
    return jsonAgentResult(failResult("command", "缺少命令名", "validation"));
  }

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
