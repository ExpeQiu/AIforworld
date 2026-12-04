import { randomBytes, timingSafeEqual } from "crypto";
import fs from "fs";
import path from "path";
import { cmsBasePath } from "@/lib/site-base";
import { isWikiSiteId, WIKI_SITE_IDS, type SiteId } from "@/lib/sites-config";
import { log } from "@/lib/logger";

export type WikiMcpConfig = {
  token: string;
  allowDestructive: boolean;
  allowCidrs: string;
  updatedAt?: string;
  updatedBy?: string;
};

export type GatewayStore = {
  publicBaseUrl: string;
  sites: Partial<Record<SiteId, WikiMcpConfig>>;
};

const DEFAULT_PUBLIC_BASE = "https://www.aiforworld.cn/cmsai/api/agent/v1";

function configPath(): string {
  const override = process.env.CMS_AGENT_GATEWAY_FILE?.trim();
  if (override) return override;
  return path.join(process.cwd(), "storage", "agent-gateway.json");
}

export function defaultPublicBaseUrl(): string {
  const fromEnv = process.env.CMS_AGENT_PUBLIC_BASE_URL?.trim();
  if (fromEnv) return fromEnv.replace(/\/$/, "");
  const base = cmsBasePath();
  if (base) {
    const host = process.env.PORTAL_PUBLIC_URL?.replace(/\/$/, "") || "https://www.aiforworld.cn";
    return `${host}${base}/api/agent/v1`;
  }
  return DEFAULT_PUBLIC_BASE;
}

function emptyWiki(): WikiMcpConfig {
  return { token: "", allowDestructive: false, allowCidrs: "" };
}

export function emptyGatewayStore(): GatewayStore {
  return { publicBaseUrl: defaultPublicBaseUrl(), sites: {} };
}

function parseWiki(raw: unknown): WikiMcpConfig {
  const row = raw && typeof raw === "object" ? (raw as Partial<WikiMcpConfig>) : {};
  return {
    token: String(row.token || "").trim(),
    allowDestructive: Boolean(row.allowDestructive),
    allowCidrs: String(row.allowCidrs || "").trim(),
    updatedAt: row.updatedAt,
    updatedBy: row.updatedBy,
  };
}

export function loadGatewayStore(): GatewayStore {
  const fallback = emptyGatewayStore();
  const file = configPath();
  if (!fs.existsSync(file)) return fallback;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, unknown>;
    const sites: GatewayStore["sites"] = {};
    const rawSites = raw.sites && typeof raw.sites === "object" ? (raw.sites as Record<string, unknown>) : {};
    for (const [id, value] of Object.entries(rawSites)) {
      if (!isWikiSiteId(id)) continue;
      sites[id] = parseWiki(value);
    }
    if (typeof raw.token === "string" && raw.token.trim() && Object.keys(sites).length === 0) {
      log("warn", "wiki_mcp_legacy_token_ignored", {
        path: file,
        note: "旧的全局 Token 不再授权任何 Wiki，请在各 Wiki 的 MCP管理 中单独配置",
      });
    }
    return {
      publicBaseUrl: String(raw.publicBaseUrl || fallback.publicBaseUrl).replace(/\/$/, ""),
      sites,
    };
  } catch (err) {
    log("error", "wiki_mcp_config_read_failed", {
      path: file,
      error: err instanceof Error ? err.message : String(err),
    });
    return fallback;
  }
}

function writeStore(store: GatewayStore) {
  const dir = path.dirname(configPath());
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(configPath(), `${JSON.stringify(store, null, 2)}\n`, "utf8");
}

export function wikiMcpConfig(siteId: string): WikiMcpConfig {
  if (!isWikiSiteId(siteId)) return emptyWiki();
  return loadGatewayStore().sites[siteId] ?? emptyWiki();
}

export function saveWikiMcpConfig(
  siteId: SiteId,
  patch: Partial<WikiMcpConfig> & { publicBaseUrl?: string },
  actor: string
): { store: GatewayStore; wiki: WikiMcpConfig } {
  if (!isWikiSiteId(siteId)) {
    throw new Error(`不是 Wiki 站点: ${siteId}`);
  }
  const store = loadGatewayStore();
  const current = store.sites[siteId] ?? emptyWiki();
  const nextToken = patch.token !== undefined ? String(patch.token).trim() : current.token;
  if (nextToken) {
    for (const [id, cfg] of Object.entries(store.sites)) {
      if (id !== siteId && cfg?.token && tokenEquals(cfg.token, nextToken)) {
        throw new Error("该 Token 已授权其他 Wiki");
      }
    }
  }
  const wiki: WikiMcpConfig = {
    token: nextToken,
    allowDestructive:
      patch.allowDestructive !== undefined ? Boolean(patch.allowDestructive) : current.allowDestructive,
    allowCidrs: patch.allowCidrs !== undefined ? String(patch.allowCidrs).trim() : current.allowCidrs,
    updatedAt: new Date().toISOString(),
    updatedBy: actor,
  };
  store.sites[siteId] = wiki;
  if (patch.publicBaseUrl !== undefined) {
    const base = patch.publicBaseUrl.trim().replace(/\/$/, "");
    store.publicBaseUrl = base || defaultPublicBaseUrl();
  }
  if (!store.publicBaseUrl) store.publicBaseUrl = defaultPublicBaseUrl();
  writeStore(store);
  log("info", "wiki_mcp_saved", {
    siteId,
    actor,
    tokenConfigured: Boolean(wiki.token),
    allowDestructive: wiki.allowDestructive,
    cidr: Boolean(wiki.allowCidrs),
  });
  return { store, wiki };
}

export type WikiTokenMatch = {
  siteId: SiteId;
  allowDestructive: boolean;
  allowCidrs: string;
};

function tokenEquals(expected: string, provided: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || a.length === 0) return false;
  return timingSafeEqual(a, b);
}

/** 用 Token 反查唯一 Wiki。未配置任何 Wiki Token 时返回 not_configured。 */
export function matchWikiToken(
  provided: string
): { ok: true; match: WikiTokenMatch } | { ok: false; code: "token" | "not_configured"; error: string } {
  const store = loadGatewayStore();
  const configured = Object.values(store.sites).some((cfg) => cfg?.token);
  if (!configured) {
    return { ok: false, code: "not_configured", error: "尚未为任何 Wiki 配置 MCP Token" };
  }
  for (const [id, cfg] of Object.entries(store.sites)) {
    if (!cfg?.token || !isWikiSiteId(id)) continue;
    if (tokenEquals(cfg.token, provided)) {
      return {
        ok: true,
        match: { siteId: id, allowDestructive: cfg.allowDestructive, allowCidrs: cfg.allowCidrs },
      };
    }
  }
  return { ok: false, code: "token", error: "Agent token 无效或未提供" };
}

export function maskToken(token: string): string {
  const t = token.trim();
  if (!t) return "（未配置）";
  if (t.length <= 10) return `${t.slice(0, 2)}***`;
  return `${t.slice(0, 8)}…${t.slice(-4)}（长度 ${t.length}）`;
}

/** 对外根地址去掉 Wiki 路径后缀，得到各站共用的主机前缀。 */
export function normalizeAgentRoot(input: string, siteId: string): string {
  let url = input.trim().replace(/\/$/, "");
  for (const suffix of ["/mcp", "/manifest", "/commands"]) {
    if (url.endsWith(suffix)) url = url.slice(0, -suffix.length).replace(/\/$/, "");
  }
  const siteSuffix = [...WIKI_SITE_IDS, siteId].find((id) => url.endsWith(`/${id}`));
  if (siteSuffix) url = url.slice(0, -(`/${siteSuffix}`.length)).replace(/\/$/, "");
  return url;
}

export function wikiAgentUrls(publicBaseUrl: string, siteId: string) {
  const root = normalizeAgentRoot(publicBaseUrl, siteId);
  const agentBase = `${root}/${siteId}`;
  return {
    root,
    agentBase,
    mcpUrl: `${agentBase}/mcp`,
    manifestUrl: `${agentBase}/manifest`,
    commandsUrl: `${agentBase}/commands`,
  };
}

export function generateAgentToken(siteId: string): string {
  const slug = siteId.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  return `cmsai-${slug}-${randomBytes(16).toString("hex")}`;
}
