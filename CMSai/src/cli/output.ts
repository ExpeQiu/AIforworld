import type { ServiceCode } from "@/lib/services/documents";

export const EXIT = {
  OK: 0,
  ERROR: 1,
  VALIDATION: 2,
  NOT_FOUND: 3,
  TOKEN: 4,
  EXPORT: 5,
} as const;

export type ExitCode = (typeof EXIT)[keyof typeof EXIT];

export type CliIo = {
  stdout: (text: string) => void;
  stderr: (text: string) => void;
};

export const defaultIo: CliIo = {
  stdout: (text) => process.stdout.write(text.endsWith("\n") ? text : `${text}\n`),
  stderr: (text) => process.stderr.write(text.endsWith("\n") ? text : `${text}\n`),
};

export function exitForCode(code?: string): ExitCode {
  switch (code) {
    case "validation":
    case "conflict":
    case "forbidden":
      return EXIT.VALIDATION;
    case "not_found":
      return EXIT.NOT_FOUND;
    case "token":
    case "not_configured":
      return EXIT.TOKEN;
    case "export":
      return EXIT.EXPORT;
    default:
      return EXIT.ERROR;
  }
}

export function emitOk(
  io: CliIo,
  command: string,
  data: unknown,
  format: string
) {
  if (format === "table") {
    io.stdout(renderTable(data));
    return EXIT.OK;
  }
  io.stdout(JSON.stringify({ ok: true, command, data }));
  return EXIT.OK;
}

export function emitFail(
  io: CliIo,
  command: string,
  error: string,
  code: ServiceCode | "token" | "export" | "forbidden" | "not_configured" | "accepted" | "unknown" = "unknown",
  data?: unknown
) {
  const payload: Record<string, unknown> = { ok: false, command, error, code };
  if (data !== undefined) payload.data = data;
  io.stdout(JSON.stringify(payload));
  return exitForCode(code);
}

function renderTable(data: unknown): string {
  if (data == null) return "";
  if (Array.isArray(data)) {
    if (data.length === 0) return "(empty)";
    if (data.every((row) => row && typeof row === "object")) {
      const keys = Object.keys(data[0] as object);
      const lines = [keys.join("\t")];
      for (const row of data) {
        const rec = row as Record<string, unknown>;
        lines.push(keys.map((k) => stringifyCell(rec[k])).join("\t"));
      }
      return lines.join("\n");
    }
    return data.map((x) => stringifyCell(x)).join("\n");
  }
  if (typeof data === "object") {
    return Object.entries(data as Record<string, unknown>)
      .map(([k, v]) => `${k}\t${stringifyCell(v)}`)
      .join("\n");
  }
  return String(data);
}

function stringifyCell(value: unknown): string {
  if (value == null) return "";
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
