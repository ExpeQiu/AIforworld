import { timingSafeEqual } from "crypto";
import {
  resolvedAgentToken,
  resolvedAllowCidrs,
  resolvedAllowDestructive,
} from "./gateway-config";

export function getAgentToken(): string {
  return resolvedAgentToken();
}

export function agentAllowDestructive(): boolean {
  return resolvedAllowDestructive();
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

function tokenMatches(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export type AgentAuthResult =
  | { ok: true }
  | { ok: false; error: string; code: "token" | "not_configured" };

/** HTTP/MCP：必须配置 Token（文件或 CMS_AGENT_TOKEN）且匹配 */
export function assertAgentToken(provided: string): AgentAuthResult {
  const expected = getAgentToken();
  if (!expected) {
    return { ok: false, error: "CMS_AGENT_TOKEN 未配置，Agent 入口不可用", code: "not_configured" };
  }
  if (!tokenMatches(provided, expected)) {
    return { ok: false, error: "Agent token 无效或未提供", code: "token" };
  }
  return { ok: true };
}

export function parseAllowCidrs(): string[] {
  return resolvedAllowCidrs()
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** 简易 IPv4 精确匹配或前缀；空列表表示不限制 */
export function clientIpAllowed(ip: string | null): boolean {
  const rules = parseAllowCidrs();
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
