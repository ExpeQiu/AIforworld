import fs from "fs";
import os from "os";
import path from "path";
import { assertAgentToken } from "../src/lib/agent/auth";
import { dispatchAgentCommand } from "../src/lib/agent/dispatch";
import { saveWikiMcpConfig } from "../src/lib/agent/gateway-config";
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

  const gatewayFile = path.join(os.tmpdir(), `cmsai-gw-smoke-${process.pid}.json`);
  const prevGateway = process.env.CMS_AGENT_GATEWAY_FILE;
  process.env.CMS_AGENT_GATEWAY_FILE = gatewayFile;
  fs.rmSync(gatewayFile, { force: true });
  const auth = assertAgentToken("");
  fs.writeFileSync(`${dir}/auth-unconfigured.json`, JSON.stringify(auth));
  if (auth.ok || auth.code !== "not_configured") {
    console.error(auth);
    process.exit(1);
  }

  saveWikiMcpConfig("ai-wiki", { token: "verify-agent-token" }, "verify");
  const okAuth = assertAgentToken("verify-agent-token");
  const badAuth = assertAgentToken("wrong");
  fs.writeFileSync(`${dir}/auth-ok.json`, JSON.stringify(okAuth));
  fs.writeFileSync(`${dir}/auth-bad.json`, JSON.stringify(badAuth));
  fs.rmSync(gatewayFile, { force: true });
  if (prevGateway !== undefined) process.env.CMS_AGENT_GATEWAY_FILE = prevGateway;
  else delete process.env.CMS_AGENT_GATEWAY_FILE;
  if (!okAuth.ok || badAuth.ok || (okAuth.ok && okAuth.match.siteId !== "ai-wiki")) {
    console.error(okAuth, badAuth);
    process.exit(1);
  }

  const server = createCmsaiMcpServer({ channel: "mcp", actor: "verify" });
  await server.close();
  console.log("[verify] agent dispatch/auth/mcp ok");
}

void main();
