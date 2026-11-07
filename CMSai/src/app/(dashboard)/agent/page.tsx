import { getAgentGatewayViewAction } from "@/lib/actions/agent-gateway";
import { AgentGatewayPanel } from "@/components/admin/AgentGatewayPanel";

export const dynamic = "force-dynamic";

export default async function AgentGatewayPage() {
  const view = await getAgentGatewayViewAction();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Agent 接入</h2>
        <p className="mt-1 text-sm text-zinc-500">
          维护云上 Agent Gateway 的 Base URL 与授权 Token，供 OpenClaw / Hermes / Codex 等内容维护对接。
        </p>
      </div>
      <AgentGatewayPanel initial={view} />
    </div>
  );
}
