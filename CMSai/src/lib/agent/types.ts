import type { ServiceCode } from "@/lib/services/documents";

export type AgentChannel = "cli" | "http" | "mcp";

export type AgentSafe = true | false | "write_with_confirm" | "background_only";

export type AgentResultCode = ServiceCode | "token" | "export" | "forbidden" | "not_configured" | "accepted";

export type AgentResult = {
  ok: boolean;
  command: string;
  data?: unknown;
  error?: string;
  code?: AgentResultCode;
  /** 异步任务已接受 */
  async?: boolean;
  jobId?: string;
};

export type AgentDispatchContext = {
  channel: AgentChannel;
  actor: string;
  demo?: boolean;
  /** 写操作确认；CLI 通道默认视为已确认 */
  confirm?: boolean;
  /** 是否允许 destructive（docs-delete / restore） */
  allowDestructive?: boolean;
  /** HTTP/MCP：Token 授权的唯一 Wiki。CLI 不设置。 */
  authorizedSiteId?: string;
};

export type AgentParams = Record<string, unknown>;

export function okResult(command: string, data: unknown): AgentResult {
  return { ok: true, command, data };
}

export function failResult(
  command: string,
  error: string,
  code: AgentResultCode = "unknown",
  data?: unknown
): AgentResult {
  const out: AgentResult = { ok: false, command, error, code };
  if (data !== undefined) out.data = data;
  return out;
}

export function httpStatusFor(result: AgentResult): number {
  if (result.async && result.ok) return 202;
  if (result.ok) return 200;
  switch (result.code) {
    case "token":
      return 401;
    case "forbidden":
      return 403;
    case "not_found":
      return 404;
    case "not_configured":
      return 503;
    case "validation":
    case "conflict":
      return 422;
    case "export":
      return 502;
    default:
      return 500;
  }
}
