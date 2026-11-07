import fs from "fs";
import path from "path";

/** CLI 写操作审计（与 agent.log 分离） */
export function appendCliAudit(event: Record<string, unknown>) {
  const dir = path.join(process.cwd(), "logs");
  fs.mkdirSync(dir, { recursive: true });
  const line = JSON.stringify({ ts: new Date().toISOString(), ...event });
  fs.appendFileSync(path.join(dir, "cli.log"), `${line}\n`, "utf8");
}
