import fs from "fs";
import { assertAgentToken } from "../src/lib/agent/auth";
import { dispatchAgentCommand } from "../src/lib/agent/dispatch";
import { createCmsaiMcpServer } from "../src/lib/agent/mcp-tools";

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error("usage: agent-smoke.ts <out-dir>");
  fs.mkdirSync(dir, { recursive: true });

  const health = await dispatchAgentCommand(
    "health",
    {},
    { channel: "http", actor: "verify", demo: true, confirm: true }
  );
  fs.writeFileSync(`${dir}/dispatch-health.json`, JSON.stringify(health));
  if (!health.ok) {
    console.error(health);
    process.exit(1);
  }

  const denied = await dispatchAgentCommand(
    "docs-upsert",
    { site: "ai-wiki" },
    { channel: "http", actor: "verify", demo: true }
  );
  fs.writeFileSync(`${dir}/dispatch-deny.json`, JSON.stringify(denied));
  if (denied.ok || denied.code !== "validation") {
    console.error("expected confirm validation", denied);
    process.exit(1);
  }

  const prev = process.env.CMS_AGENT_TOKEN;
  delete process.env.CMS_AGENT_TOKEN;
  const auth = assertAgentToken("");
  fs.writeFileSync(`${dir}/auth-unconfigured.json`, JSON.stringify(auth));
  if (auth.ok || auth.code !== "not_configured") {
    console.error(auth);
    process.exit(1);
  }

  process.env.CMS_AGENT_TOKEN = "verify-agent-token";
  const okAuth = assertAgentToken("verify-agent-token");
  const badAuth = assertAgentToken("wrong");
  fs.writeFileSync(`${dir}/auth-ok.json`, JSON.stringify(okAuth));
  fs.writeFileSync(`${dir}/auth-bad.json`, JSON.stringify(badAuth));
  if (!okAuth.ok || badAuth.ok) {
    console.error(okAuth, badAuth);
    process.exit(1);
  }
  if (prev !== undefined) process.env.CMS_AGENT_TOKEN = prev;
  else delete process.env.CMS_AGENT_TOKEN;

  const server = createCmsaiMcpServer({ channel: "mcp", actor: "verify" });
  await server.close();
  console.log("[verify] agent dispatch/auth/mcp ok");
}

void main();
