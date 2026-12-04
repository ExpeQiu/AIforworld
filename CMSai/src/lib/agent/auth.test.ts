import fs from "fs";
import os from "os";
import path from "path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { assertAgentToken, clientIpAllowed } from "./auth";
import { saveWikiMcpConfig, wikiAgentUrls } from "./gateway-config";

describe("agent auth", () => {
  let file = "";

  beforeEach(() => {
    file = path.join(os.tmpdir(), `cmsai-gw-${process.pid}-${Date.now()}.json`);
    process.env.CMS_AGENT_GATEWAY_FILE = file;
  });

  afterEach(() => {
    delete process.env.CMS_AGENT_GATEWAY_FILE;
    fs.rmSync(file, { force: true });
  });

  it("未配置任何 Wiki token → not_configured", () => {
    const r = assertAgentToken("x");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("not_configured");
  });

  it("Token 只命中对应 Wiki", () => {
    saveWikiMcpConfig("fanc-wiki", { token: "fanc-secret", allowCidrs: "10.0.0.0/8" }, "test");
    saveWikiMcpConfig("os-wiki", { token: "os-secret" }, "test");

    const fanc = assertAgentToken("fanc-secret");
    expect(fanc.ok).toBe(true);
    if (fanc.ok) expect(fanc.match.siteId).toBe("fanc-wiki");

    const osWiki = assertAgentToken("os-secret");
    expect(osWiki.ok).toBe(true);
    if (osWiki.ok) expect(osWiki.match.siteId).toBe("os-wiki");

    const bad = assertAgentToken("nope");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.code).toBe("token");
  });

  it("拒绝把同一 Token 授给第二座 Wiki", () => {
    saveWikiMcpConfig("ai-wiki", { token: "shared" }, "test");
    expect(() => saveWikiMcpConfig("autocar-wiki", { token: "shared" }, "test")).toThrow(/其他 Wiki/);
  });

  it("每座 Wiki 的对外地址带上站点路径", () => {
    const ai = wikiAgentUrls("https://www.aiforworld.cn/cmsai/api/agent/v1", "ai-wiki");
    const fanc = wikiAgentUrls("https://www.aiforworld.cn/cmsai/api/agent/v1/ai-wiki", "fanc-wiki");
    expect(ai.agentBase).toBe("https://www.aiforworld.cn/cmsai/api/agent/v1/ai-wiki");
    expect(ai.mcpUrl).toBe("https://www.aiforworld.cn/cmsai/api/agent/v1/ai-wiki/mcp");
    expect(fanc.mcpUrl).toBe("https://www.aiforworld.cn/cmsai/api/agent/v1/fanc-wiki/mcp");
    expect(fanc.commandsUrl).toBe("https://www.aiforworld.cn/cmsai/api/agent/v1/fanc-wiki/commands");
  });

  it("CIDR 允许列表按传入规则判断", () => {
    expect(clientIpAllowed("127.0.0.1", "127.0.0.1,10.0.0.0/8")).toBe(true);
    expect(clientIpAllowed("10.1.2.3", "127.0.0.1,10.0.0.0/8")).toBe(true);
    expect(clientIpAllowed("192.168.1.1", "127.0.0.1,10.0.0.0/8")).toBe(false);
    expect(clientIpAllowed("192.168.1.1", "")).toBe(true);
  });
});
