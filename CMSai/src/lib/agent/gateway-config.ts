import { randomBytes } from "crypto";
import fs from "fs";
import path from "path";
import { cmsBasePath } from "@/lib/site-base";

export type AgentGatewayConfig = {
  /** 对外 Agent Base，如 https://www.aiforworld.cn/cmsai/api/agent/v1 */
  publicBaseUrl: string;
  /** 覆盖环境变量 CMS_AGENT_TOKEN；空则回退 env */
  token: string;
  allowDestructive: boolean;
  /** 逗号分隔 CIDR/IP；空=不限 */
  allowCidrs: string;
  updatedAt?: string;
  updatedBy?: string;
};

const DEFAULT_PUBLIC_BASE = "https://www.aiforworld.cn/cmsai/api/agent/v1";

function configPath(): string {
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

export function emptyGatewayConfig(): AgentGatewayConfig {
  return {
    publicBaseUrl: defaultPublicBaseUrl(),
    token: "",
    allowDestructive: false,
    allowCidrs: "",
  };
}

export function loadGatewayConfig(): AgentGatewayConfig {
  const fallback = emptyGatewayConfig();
  const file = configPath();
  if (!fs.existsSync(file)) return fallback;
  try {
    const raw = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<AgentGatewayConfig>;
    return {
      publicBaseUrl: String(raw.publicBaseUrl || fallback.publicBaseUrl).replace(/\/$/, ""),
      token: String(raw.token || "").trim(),
      allowDestructive: Boolean(raw.allowDestructive),
      allowCidrs: String(raw.allowCidrs || "").trim(),
      updatedAt: raw.updatedAt,
      updatedBy: raw.updatedBy,
    };
  } catch {
    return fallback;
  }
}

export function saveGatewayConfig(
  patch: Partial<AgentGatewayConfig>,
  actor: string
): AgentGatewayConfig {
  const current = loadGatewayConfig();
  const next: AgentGatewayConfig = {
    publicBaseUrl: (patch.publicBaseUrl ?? current.publicBaseUrl).trim().replace(/\/$/, ""),
    token: patch.token !== undefined ? String(patch.token).trim() : current.token,
    allowDestructive:
      patch.allowDestructive !== undefined ? Boolean(patch.allowDestructive) : current.allowDestructive,
    allowCidrs: patch.allowCidrs !== undefined ? String(patch.allowCidrs).trim() : current.allowCidrs,
    updatedAt: new Date().toISOString(),
    updatedBy: actor,
  };
  if (!next.publicBaseUrl) next.publicBaseUrl = defaultPublicBaseUrl();
  const dir = path.dirname(configPath());
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(configPath(), `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

/** 生效中的 Token：配置文件优先，否则 env */
export function resolvedAgentToken(): string {
  const fromFile = loadGatewayConfig().token.trim();
  if (fromFile) return fromFile;
  return process.env.CMS_AGENT_TOKEN?.trim() || "";
}

export function resolvedAllowDestructive(): boolean {
  if (fs.existsSync(configPath())) return loadGatewayConfig().allowDestructive;
  return process.env.CMS_AGENT_ALLOW_DESTRUCTIVE === "true";
}

export function resolvedAllowCidrs(): string {
  if (fs.existsSync(configPath())) return loadGatewayConfig().allowCidrs;
  return (process.env.CMS_AGENT_ALLOW_CIDRS || "").trim();
}

export function maskToken(token: string): string {
  const t = token.trim();
  if (!t) return "（未配置）";
  if (t.length <= 10) return `${t.slice(0, 2)}***`;
  return `${t.slice(0, 8)}…${t.slice(-4)}（长度 ${t.length}）`;
}

export function generateAgentToken(): string {
  return `cmsai-agent-${randomBytes(16).toString("hex")}`;
}
