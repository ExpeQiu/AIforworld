import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { dispatchAgentCommand } from "./dispatch";
import { loadAgentManifest, type ManifestCommand, type ManifestParam } from "./manifest";
import type { AgentChannel, AgentParams } from "./types";
import pkg from "../../../package.json";

function paramToZod(name: string, spec: ManifestParam) {
  let schema: z.ZodTypeAny;
  switch (spec.type) {
    case "integer":
      schema = z.number().int();
      if (typeof spec.minimum === "number") schema = (schema as z.ZodNumber).min(spec.minimum);
      break;
    case "boolean":
      schema = z.boolean();
      break;
    case "string":
    default:
      if (spec.enum?.length) schema = z.enum(spec.enum as [string, ...string[]]);
      else schema = z.string();
      break;
  }
  if (spec.description) schema = schema.describe(spec.description);
  if (spec.default !== undefined) schema = schema.optional().default(spec.default as never);
  else schema = schema.optional();
  // name unused; shape key carries it
  void name;
  return schema;
}

function buildInputShape(cmd: ManifestCommand): Record<string, z.ZodTypeAny> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const [key, spec] of Object.entries(cmd.params || {})) {
    shape[key] = paramToZod(key, spec);
  }
  if (cmd.agent_safe === "write_with_confirm" || cmd.agent_safe === false || cmd.human_required) {
    shape.confirm = z.boolean().optional().describe("写操作确认，远程通道必填 true");
  }
  if (cmd.name === "docs-upsert" || cmd.name === "docs-validate") {
    shape.markdown = z.string().optional().describe("内联 Markdown（含 frontmatter）");
    shape.body = z.string().optional().describe("同 markdown");
    shape.dryRun = z.boolean().optional();
  }
  shape.demo = z.boolean().optional().describe("演示模式，尽量不写库");
  return shape;
}

function toolDescription(cmd: ManifestCommand): string {
  const bits = [cmd.description];
  if (cmd.agent_safe === "write_with_confirm") bits.push("写操作：需 confirm=true");
  if (cmd.agent_safe === "background_only") bits.push("长任务：异步返回 jobId");
  if (cmd.agent_safe === false || cmd.human_required) bits.push(cmd.reason || "破坏性，默认禁止");
  if (cmd.local_only) bits.push("仅本机 CLI");
  return bits.join("。");
}

export function createCmsaiMcpServer(opts: {
  channel: AgentChannel;
  actor: string;
  authorizedSiteId?: string;
  allowDestructive?: boolean;
}): McpServer {
  const server = new McpServer({
    name: "cmsai",
    version: pkg.version,
  });
  const manifest = loadAgentManifest();

  for (const cmd of manifest.commands) {
    if (opts.channel !== "cli" && (cmd.local_only || cmd.name === "vault-import")) {
      // 仍注册但调用会返回 forbidden，便于客户端发现
    }
    const shape = buildInputShape(cmd);
    server.registerTool(
      cmd.name,
      {
        title: cmd.name,
        description: toolDescription(cmd),
        inputSchema: shape,
      },
      async (args) => {
        const params = { ...(args as AgentParams) };
        const demo = params.demo === true;
        const confirm = params.confirm === true;
        const result = await dispatchAgentCommand(cmd.name, params, {
          channel: opts.channel,
          actor: opts.actor,
          demo,
          confirm,
          authorizedSiteId: opts.authorizedSiteId,
          allowDestructive: opts.allowDestructive,
        });
        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(result),
            },
          ],
          isError: !result.ok,
        };
      }
    );
  }

  return server;
}
