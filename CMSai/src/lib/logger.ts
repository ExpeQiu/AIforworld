type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

let minLevel: LogLevel = "info";

export function setLogLevel(level: LogLevel) {
  minLevel = level;
}

export function log(
  level: LogLevel,
  message: string,
  extra: Record<string, unknown> = {}
) {
  if (LEVEL_RANK[level] < LEVEL_RANK[minLevel]) return;
  const line = {
    ts: new Date().toISOString(),
    level,
    msg: message,
    service: "cmsai",
    ...extra,
  };
  process.stderr.write(`${JSON.stringify(line)}\n`);
}
