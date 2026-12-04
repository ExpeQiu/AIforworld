import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { createCmsaiMcpServer } from "@/lib/agent/mcp-tools";
import { extractAgentActor } from "@/lib/agent/auth";
import { guardAgentRequest } from "@/lib/agent/http";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handle(request: Request): Promise<Response> {
  const guard = guardAgentRequest(request);
  if (!guard.ok) return guard.response;

  const actor = extractAgentActor(request, "agent:mcp");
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

export async function GET(request: Request) {
  return handle(request);
}

export async function POST(request: Request) {
  return handle(request);
}

export async function DELETE(request: Request) {
  return handle(request);
}
