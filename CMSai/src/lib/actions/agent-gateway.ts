"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { log } from "@/lib/logger";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef, isWikiSiteId, type SiteId } from "@/lib/sites-config";
import {
  generateAgentToken,
  loadGatewayStore,
  maskToken,
  normalizeAgentRoot,
  saveWikiMcpConfig,
  wikiAgentUrls,
  wikiMcpConfig,
  type WikiMcpConfig,
} from "@/lib/agent/gateway-config";

export type AgentGatewayView = {
  available: true;
  siteId: SiteId;
  siteName: string;
  publicBaseUrl: string;
  agentBase: string;
  tokenMasked: string;
  tokenConfigured: boolean;
  allowDestructive: boolean;
  allowCidrs: string;
  updatedAt?: string;
  updatedBy?: string;
  mcpUrl: string;
  manifestUrl: string;
  commandsUrl: string;
};

export type AgentGatewayPageState =
  | AgentGatewayView
  | { available: false; reason: string };

async function currentWiki(): Promise<{ ok: true; siteId: SiteId; siteName: string } | { ok: false; reason: string }> {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (!def || !isWikiSiteId(siteId)) {
    return { ok: false, reason: "MCP 按 Wiki 单独配置。请先在侧栏切换到 AI Wiki、Autocar Wiki、Fanc Wiki 或 OS Wiki。" };
  }
  return { ok: true, siteId, siteName: def.name };
}

function toView(siteId: SiteId, siteName: string, wiki: WikiMcpConfig, publicBaseUrl: string): AgentGatewayView {
  const urls = wikiAgentUrls(publicBaseUrl, siteId);
  return {
    available: true,
    siteId,
    siteName,
    publicBaseUrl: urls.root,
    agentBase: urls.agentBase,
    tokenMasked: maskToken(wiki.token),
    tokenConfigured: Boolean(wiki.token),
    allowDestructive: wiki.allowDestructive,
    allowCidrs: wiki.allowCidrs,
    updatedAt: wiki.updatedAt,
    updatedBy: wiki.updatedBy,
    mcpUrl: urls.mcpUrl,
    manifestUrl: urls.manifestUrl,
    commandsUrl: urls.commandsUrl,
  };
}

export async function getAgentGatewayViewAction(): Promise<AgentGatewayPageState> {
  await requireAdminSession();
  const wiki = await currentWiki();
  if (!wiki.ok) return { available: false, reason: wiki.reason };
  const store = loadGatewayStore();
  const view = toView(wiki.siteId, wiki.siteName, wikiMcpConfig(wiki.siteId), store.publicBaseUrl);
  log("info", "wiki_mcp_view", { siteId: wiki.siteId, agentBase: view.agentBase });
  return view;
}

export async function saveAgentGatewayAction(input: {
  publicBaseUrl: string;
  allowDestructive: boolean;
  allowCidrs: string;
  /** 若提供则写入新 token；空表示不改 */
  token?: string;
}): Promise<{ ok: true; view: AgentGatewayView } | { ok: false; error: string }> {
  const session = await requireAdminSession();
  const wiki = await currentWiki();
  if (!wiki.ok) return { ok: false, error: wiki.reason };
  const actor = session.user.name || session.user.id;
  const publicBaseUrl = normalizeAgentRoot(input.publicBaseUrl, wiki.siteId);
  if (!publicBaseUrl.startsWith("http://") && !publicBaseUrl.startsWith("https://")) {
    return { ok: false, error: "对外地址须以 http(s):// 开头" };
  }
  try {
    const saved = saveWikiMcpConfig(
      wiki.siteId,
      {
        publicBaseUrl,
        allowDestructive: Boolean(input.allowDestructive),
        allowCidrs: input.allowCidrs.trim(),
        ...(input.token?.trim() ? { token: input.token.trim() } : {}),
      },
      actor
    );
    await prisma.auditLog.create({
      data: {
        actor,
        action: "wiki_mcp_update",
        siteId: wiki.siteId,
        detail: `base=${saved.store.publicBaseUrl}; destructive=${saved.wiki.allowDestructive}; token=${maskToken(saved.wiki.token)}`,
      },
    });
    log("info", "wiki_mcp_update", { actor, siteId: wiki.siteId });
    revalidatePath("/agent");
    return { ok: true, view: toView(wiki.siteId, wiki.siteName, saved.wiki, saved.store.publicBaseUrl) };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    log("warn", "wiki_mcp_update_failed", { actor, siteId: wiki.siteId, error });
    return { ok: false, error };
  }
}

export async function rotateAgentTokenAction(): Promise<
  { ok: true; token: string; view: AgentGatewayView } | { ok: false; error: string }
> {
  const session = await requireAdminSession();
  const wiki = await currentWiki();
  if (!wiki.ok) return { ok: false, error: wiki.reason };
  const actor = session.user.name || session.user.id;
  const token = generateAgentToken(wiki.siteId);
  try {
    const saved = saveWikiMcpConfig(wiki.siteId, { token }, actor);
    await prisma.auditLog.create({
      data: {
        actor,
        action: "wiki_mcp_rotate_token",
        siteId: wiki.siteId,
        detail: `token=${maskToken(token)}`,
      },
    });
    log("info", "wiki_mcp_rotate_token", { actor, siteId: wiki.siteId });
    revalidatePath("/agent");
    return { ok: true, token, view: toView(wiki.siteId, wiki.siteName, saved.wiki, saved.store.publicBaseUrl) };
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    log("warn", "wiki_mcp_rotate_failed", { actor, siteId: wiki.siteId, error });
    return { ok: false, error };
  }
}
