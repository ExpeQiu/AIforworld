import { getAgentGatewayViewAction } from "@/lib/actions/agent-gateway";
import { AgentGatewayPanel } from "@/components/admin/AgentGatewayPanel";

export const dynamic = "force-dynamic";

export default async function AgentGatewayPage() {
  const view = await getAgentGatewayViewAction();

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">MCP管理</h2>
        <p className="mt-1 text-sm text-zinc-500">
          {view.available
            ? `${view.siteName} 单独配置 Token、来源白名单与破坏性命令。该 Token 不能访问其他 Wiki。`
            : view.reason}
        </p>
      </div>
      {view.available ? <AgentGatewayPanel key={view.siteId} initial={view} /> : null}
    </div>
  );
}
