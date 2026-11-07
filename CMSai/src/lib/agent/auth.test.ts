import { afterEach, describe, expect, it } from "vitest";
import { assertAgentToken, clientIpAllowed } from "./auth";

describe("agent auth", () => {
  afterEach(() => {
    delete process.env.CMS_AGENT_TOKEN;
    delete process.env.CMS_AGENT_ALLOW_CIDRS;
  });

  it("未配置 token → not_configured", () => {
    delete process.env.CMS_AGENT_TOKEN;
    const r = assertAgentToken("x");
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe("not_configured");
  });

  it("token 匹配", () => {
    process.env.CMS_AGENT_TOKEN = "secret";
    expect(assertAgentToken("secret").ok).toBe(true);
    const bad = assertAgentToken("nope");
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.code).toBe("token");
  });

  it("CIDR 允许列表", () => {
    process.env.CMS_AGENT_ALLOW_CIDRS = "127.0.0.1,10.0.0.0/8";
    expect(clientIpAllowed("127.0.0.1")).toBe(true);
    expect(clientIpAllowed("10.1.2.3")).toBe(true);
    expect(clientIpAllowed("192.168.1.1")).toBe(false);
  });
});
