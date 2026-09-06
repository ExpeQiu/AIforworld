export function logPortal(
  level: "info" | "warn" | "error",
  message: string,
  extra: Record<string, unknown> = {}
) {
  const line = JSON.stringify({
    ts: new Date().toISOString(),
    level,
    msg: message,
    service: "aiforworld",
    ...extra,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}
