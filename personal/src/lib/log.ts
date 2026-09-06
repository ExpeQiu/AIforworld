export function logResume(level: "info" | "warn" | "error", event: string, extra?: Record<string, unknown>) {
  const payload = { ts: new Date().toISOString(), level, event, ...extra };
  const line = `[resume] ${JSON.stringify(payload)}`;
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}
