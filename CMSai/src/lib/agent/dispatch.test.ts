import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dispatchAgentCommand } from "./dispatch";
import { clearManifestCache } from "./manifest";

describe("dispatchAgentCommand", () => {
  beforeEach(() => {
    clearManifestCache();
  });

  afterEach(() => {
    delete process.env.CMS_AGENT_ALLOW_DESTRUCTIVE;
  });

  it("health demo ok", async () => {
    const result = await dispatchAgentCommand("health", {}, {
      channel: "cli",
      actor: "test",
      demo: true,
    });
    expect(result.ok).toBe(true);
    expect(result.command).toBe("health");
  });

  it("http 写操作无 confirm 拒绝", async () => {
    const result = await dispatchAgentCommand(
      "docs-upsert",
      { site: "ai-wiki", markdown: "---\nslug: x\ntitle: X\ntype: concept\ndomain: fundamentals\ncore_takeaway: t\nlast_updated: 2026-01-01\ngeo_publish: true\nschema_type: TechArticle\n---\nbody\n" },
      { channel: "http", actor: "agent:http", demo: true }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("validation");
    expect(result.error).toMatch(/confirm/);
  });

  it("http 写操作带 confirm 可走 demo", async () => {
    const result = await dispatchAgentCommand(
      "docs-upsert",
      {
        site: "ai-wiki",
        confirm: true,
        markdown:
          "---\nslug: x\ntitle: X\ntype: concept\ndomain: fundamentals\ncore_takeaway: t\nlast_updated: 2026-01-01\ngeo_publish: true\nschema_type: TechArticle\n---\nbody\n",
      },
      { channel: "http", actor: "agent:http", demo: true, confirm: true }
    );
    expect(result.ok).toBe(true);
  });

  it("远程禁止 vault-import", async () => {
    const result = await dispatchAgentCommand(
      "vault-import",
      { site: "ai-wiki", confirm: true },
      { channel: "mcp", actor: "agent:mcp", demo: true, confirm: true }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("forbidden");
  });

  it("Wiki Token 不能操作其他站", async () => {
    const result = await dispatchAgentCommand(
      "docs-list",
      { site: "os-wiki" },
      { channel: "mcp", actor: "agent:mcp", demo: true, authorizedSiteId: "fanc-wiki" }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("forbidden");
  });

  it("Wiki Token 不能备份全库", async () => {
    const result = await dispatchAgentCommand(
      "backup",
      {},
      { channel: "http", actor: "agent:http", demo: true, authorizedSiteId: "fanc-wiki" }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("forbidden");
  });

  it("破坏性命令默认拒绝", async () => {
    const result = await dispatchAgentCommand(
      "docs-delete",
      { site: "ai-wiki", slug: "x", confirm: true, force: true },
      { channel: "http", actor: "agent:http", demo: true, confirm: true }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("forbidden");
  });

  it("media-list demo ok", async () => {
    const result = await dispatchAgentCommand(
      "media-list",
      { site: "aiforworld" },
      { channel: "http", actor: "agent:http", demo: true }
    );
    expect(result.ok).toBe(true);
    expect(Array.isArray(result.data)).toBe(true);
  });

  it("media-upload 远程需 confirm", async () => {
    const denied = await dispatchAgentCommand(
      "media-upload",
      { site: "aiforworld", content_base64: "aaaa", filename: "x.png", mime: "image/png" },
      { channel: "http", actor: "agent:http", demo: true }
    );
    expect(denied.ok).toBe(false);
    expect(denied.error).toMatch(/confirm/);

    const ok = await dispatchAgentCommand(
      "media-upload",
      {
        site: "aiforworld",
        confirm: true,
        content_base64: "aaaa",
        filename: "x.png",
        mime: "image/png",
        kind: "cover",
      },
      { channel: "mcp", actor: "agent:mcp", demo: true, confirm: true }
    );
    expect(ok.ok).toBe(true);
  });

  it("media-delete 远程默认 forbidden", async () => {
    const result = await dispatchAgentCommand(
      "media-delete",
      { site: "aiforworld", id: "x", confirm: true, force: true },
      { channel: "http", actor: "agent:http", demo: true, confirm: true }
    );
    expect(result.ok).toBe(false);
    expect(result.code).toBe("forbidden");
  });

  it("inline markdown validate demo", async () => {
    const result = await dispatchAgentCommand(
      "docs-validate",
      {
        site: "ai-wiki",
        markdown:
          "---\nslug: agent-loop-demo\ntitle: Agent Loop\ntype: concept\ndomain: fundamentals\ncore_takeaway: loop\nlast_updated: 2026-08-16\ngeo_publish: true\nschema_type: TechArticle\n---\ntext\n",
      },
      { channel: "http", actor: "agent:http", demo: true }
    );
    expect(result.ok).toBe(true);
    expect((result.data as { slug: string }).slug).toBe("agent-loop-demo");
  });

  it("export-site-verify 远程异步", async () => {
    const result = await dispatchAgentCommand(
      "export-site-verify",
      { site: "ai-wiki", confirm: true },
      { channel: "http", actor: "agent:http", demo: true, confirm: true }
    );
    expect(result.ok).toBe(true);
    expect(result.async).toBe(true);
    expect(result.jobId).toBeTruthy();
  });
});
