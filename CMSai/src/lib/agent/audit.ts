import fs from "fs";
import path from "path";

export function appendAgentAudit(event: Record<string, unknown>) {
  const dir = path.join(process.cwd(), "logs");
  fs.mkdirSync(dir, { recursive: true });
  const line = JSON.stringify({ ts: new Date().toISOString(), ...event });
  fs.appendFileSync(path.join(dir, "agent.log"), `${line}\n`, "utf8");
}
