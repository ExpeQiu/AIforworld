"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { log } from "@/lib/logger";
import {
  generateAgentToken,
  loadGatewayConfig,
  maskToken,
  resolvedAgentToken,
  saveGatewayConfig,
  type AgentGatewayConfig,
} from "@/lib/agent/gateway-config";

export type AgentGatewayView = {
  publicBaseUrl: string;
  tokenMasked: string;
  tokenConfigured: boolean;
  tokenSource: "file" | "env" | "none";
  allowDestructive: boolean;
  allowCidrs: string;
  updatedAt?: string;
  updatedBy?: string;
  healthUrl: string;
  mcpUrl: string;
};

function toView(cfg: AgentGatewayConfig): AgentGatewayView {
  const fileToken = cfg.token.trim();
  const envToken = process.env.CMS_AGENT_TOKEN?.trim() || "";
  const effective = resolvedAgentToken();
  const source: AgentGatewayView["tokenSource"] = fileToken
    ? "file"
    : envToken
      ? "env"
      : "none";
  const base = cfg.publicBaseUrl.replace(/\/$/, "");
  return {
    publicBaseUrl: base,
    tokenMasked: maskToken(effective),
    tokenConfigured: Boolean(effective),
    tokenSource: source,
    allowDestructive: cfg.allowDestructive,
    allowCidrs: cfg.allowCidrs,
    updatedAt: cfg.updatedAt,
    updatedBy: cfg.updatedBy,
    healthUrl: base.replace(/\/api\/agent\/v1$/, "/api/health"),
    mcpUrl: `${base}/mcp`,
  };
}

export async function getAgentGatewayViewAction(): Promise<AgentGatewayView> {
  await requireAdminSession();
  return toView(loadGatewayConfig());
}

export async function saveAgentGatewayAction(input: {
  publicBaseUrl: string;
  allowDestructive: boolean;
  allowCidrs: string;
  /** 若提供则写入新 token；空字符串表示不改 */
  token?: string;
}): Promise<{ ok: true; view: AgentGatewayView } | { ok: false; error: string }> {
  const session = await requireAdminSession();
  const actor = session.user.name || session.user.id;
  const publicBaseUrl = input.publicBaseUrl.trim();
  if (!publicBaseUrl.startsWith("http://") && !publicBaseUrl.startsWith("https://")) {
    return { ok: false, error: "publicBaseUrl 须以 http(s):// 开头" };
  }
  const patch: Partial<AgentGatewayConfig> = {
    publicBaseUrl,
    allowDestructive: Boolean(input.allowDestructive),
    allowCidrs: input.allowCidrs.trim(),
  };
  if (input.token !== undefined && input.token.trim()) {
    patch.token = input.token.trim();
  }
  const saved = saveGatewayConfig(patch, actor);
  await prisma.auditLog.create({
    data: {
      actor,
      action: "agent_gateway_update",
      siteId: "aiforworld",
      detail: `base=${saved.publicBaseUrl}; destructive=${saved.allowDestructive}; token=${maskToken(resolvedAgentToken())}`,
    },
  });
  log("info", "agent_gateway_update", { actor, publicBaseUrl: saved.publicBaseUrl });
  revalidatePath("/agent");
  return { ok: true, view: toView(saved) };
}

export async function rotateAgentTokenAction(): Promise<
  { ok: true; token: string; view: AgentGatewayView } | { ok: false; error: string }
> {
  const session = await requireAdminSession();
  const actor = session.user.name || session.user.id;
  const token = generateAgentToken();
  const saved = saveGatewayConfig({ token }, actor);
  await prisma.auditLog.create({
    data: {
      actor,
      action: "agent_gateway_rotate_token",
      siteId: "aiforworld",
      detail: `token=${maskToken(token)}`,
    },
  });
  log("info", "agent_gateway_rotate_token", { actor });
  revalidatePath("/agent");
  return { ok: true, token, view: toView(saved) };
}
