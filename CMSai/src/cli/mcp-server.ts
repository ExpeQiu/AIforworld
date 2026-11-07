import "../prisma/load-env";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createCmsaiMcpServer } from "@/lib/agent/mcp-tools";

/** MCP stdio：进程级信任（SSH/本机），actor 默认 agent:mcp 或 CMS_CLI_ACTOR */
export async function runMcpStdio(): Promise<void> {
  const actor = process.env.CMS_CLI_ACTOR?.trim() || "agent:mcp";
  const server = createCmsaiMcpServer({ channel: "mcp", actor });
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
