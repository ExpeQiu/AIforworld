import { getAgentJob } from "@/lib/agent/jobs";
import { agentActorFromRequest, guardAgentRequest, jsonAgentResult } from "@/lib/agent/http";
import { appendAgentAudit } from "@/lib/agent/audit";
import { failResult, okResult } from "@/lib/agent/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const guard = guardAgentRequest(request);
  if (!guard.ok) return guard.response;
  const { id } = await ctx.params;
  const job = getAgentJob(id);
  const actor = agentActorFromRequest(request);
  if (job && job.siteId !== guard.siteId) {
    appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: false, jobId: id, siteId: guard.siteId });
    return jsonAgentResult(failResult("jobs-get", `Token 仅授权 ${guard.siteId}`, "forbidden"));
  }
  if (!job) {
    appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: false, jobId: id });
    return jsonAgentResult(failResult("jobs-get", `任务不存在：${id}`, "not_found"));
  }
  appendAgentAudit({ command: "jobs-get", actor, channel: "http", ok: true, jobId: id, status: job.status });
  return jsonAgentResult(okResult("jobs-get", job));
}
