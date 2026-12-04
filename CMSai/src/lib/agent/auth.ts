import { matchWikiToken, type WikiTokenMatch } from "./gateway-config";

/** CLI 破坏性开关仍读环境变量。HTTP/MCP 用 Token 对应 Wiki 的配置。 */
export function agentAllowDestructive(): boolean {
  return process.env.CMS_AGENT_ALLOW_DESTRUCTIVE === "true";
}

export function extractAgentToken(request: Request): string {
  const header = request.headers.get("authorization") || "";
  if (header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }
  return (
    request.headers.get("x-cms-agent-token") ||
    new URL(request.url).searchParams.get("token") ||
    ""
  );
}

export function extractAgentActor(request: Request, fallback: string): string {
  const fromHeader = request.headers.get("x-cms-actor")?.trim();
  if (fromHeader) return fromHeader;
  return fallback;
}

export type AgentAuthResult =
  | { ok: true; match: WikiTokenMatch }
  | { ok: false; error: string; code: "token" | "not_configured" };

/** HTTP/MCP：Token 必须命中某一座 Wiki 的独立配置。 */
export function assertAgentToken(provided: string): AgentAuthResult {
  const matched = matchWikiToken(provided);
  if (!matched.ok) return matched;
  return { ok: true, match: matched.match };
}

export function parseAllowCidrs(allowCidrs: string): string[] {
  return allowCidrs
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 简易 IPv4 精确匹配或前缀；空列表表示不限制 */
export function clientIpAllowed(ip: string | null, allowCidrs: string): boolean {
  const rules = parseAllowCidrs(allowCidrs);
  if (rules.length === 0) return true;
  if (!ip) return false;
  const normalized = ip.replace(/^::ffff:/, "");
  return rules.some((rule) => {
    if (rule.includes("/")) {
      const [base, bitsRaw] = rule.split("/");
      const bits = Number(bitsRaw);
      if (!Number.isFinite(bits) || bits < 0 || bits > 32) return false;
      return ipv4InCidr(normalized, base, bits);
    }
    return normalized === rule || ip === rule;
  });
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let n = 0;
  for (const p of parts) {
    const v = Number(p);
    if (!Number.isInteger(v) || v < 0 || v > 255) return null;
    n = (n << 8) + v;
  }
  return n >>> 0;
}

function ipv4InCidr(ip: string, base: string, bits: number): boolean {
  const a = ipv4ToInt(ip);
  const b = ipv4ToInt(base);
  if (a == null || b == null) return false;
  if (bits === 0) return true;
  const mask = bits === 32 ? 0xffffffff : (~((1 << (32 - bits)) - 1)) >>> 0;
  return (a & mask) === (b & mask);
}
