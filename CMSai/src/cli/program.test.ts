import { describe, expect, it } from "vitest";
import { runCli } from "./program";

function capture() {
  let stdout = "";
  let stderr = "";
  return {
    io: {
      stdout: (text: string) => {
        stdout += text.endsWith("\n") ? text : `${text}\n`;
      },
      stderr: (text: string) => {
        stderr += text.endsWith("\n") ? text : `${text}\n`;
      },
    },
    get stdout() {
      return stdout;
    },
    get stderr() {
      return stderr;
    },
  };
}

describe("cmsai demo", () => {
  it("health --demo 输出可解析 JSON", async () => {
    const cap = capture();
    const code = await runCli(["health", "--format", "json", "--demo"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.ok).toBe(true);
    expect(parsed.command).toBe("health");
    expect(parsed.data.db).toBe("demo");
  });

  it("schema show --demo 含 required 字段", async () => {
    const cap = capture();
    const code = await runCli(["schema", "show", "--site", "ai-wiki", "--format", "json", "--demo"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.data.required).toContain("core_takeaway");
    expect(parsed.data.domains).toContain("fundamentals");
  });

  it("docs validate --demo 成功", async () => {
    const cap = capture();
    const code = await runCli(["docs", "validate", "--site", "ai-wiki", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.ok).toBe(true);
    expect(parsed.data.slug).toBe("agent-loop-demo");
    expect(parsed.data.collection).toBe("concepts");
  });

  it("未知站点退出 2", async () => {
    const cap = capture();
    const code = await runCli(["schema", "show", "--site", "nope", "--format", "json"], cap.io);
    expect(code).toBe(2);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.ok).toBe(false);
    expect(parsed.code).toBe("validation");
  });

  it("check --demo 通过", async () => {
    const cap = capture();
    const code = await runCli(["check", "--site", "ai-wiki", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("check");
    expect(parsed.data.errorCount).toBe(0);
  });

  it("media list --demo 返回示例素材", async () => {
    const cap = capture();
    const code = await runCli(["media", "list", "--site", "aiforworld", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("media-list");
    expect(parsed.data[0].url).toContain("/api/public/media/");
  });

  it("media upload --demo 不写盘", async () => {
    const cap = capture();
    const code = await runCli(
      ["media", "upload", "--site", "aiforworld", "--demo", "--kind", "cover", "--format", "json"],
      cap.io
    );
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("media-upload");
    expect(parsed.data.dryRun).toBe(true);
  });

  it("media publish-creative --demo 不写库", async () => {
    const cap = capture();
    const code = await runCli(
      ["media", "publish-creative", "--site", "aiforworld", "--id", "demo-media-1", "--demo", "--format", "json"],
      cap.io
    );
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("media-publish-creative");
    expect(parsed.data.dryRun).toBe(true);
  });

  it("vault map --demo 输出四站目录对应", async () => {
    const cap = capture();
    const code = await runCli(["vault", "map", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("vault-map");
    expect(parsed.data.sites.map((s: { siteId: string }) => s.siteId)).toEqual([
      "ai-wiki",
      "autocar-wiki",
      "fanc-wiki",
      "os-wiki",
    ]);
    expect(parsed.data.sites[0].folders.some((f: { vault: string }) => f.vault === "概念")).toBe(true);
  });

  it("vault import --demo 默认 dry-run", async () => {
    const cap = capture();
    const code = await runCli(["vault", "import", "--site", "ai-wiki", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.command).toBe("vault-import");
    expect(parsed.data.dryRun).toBe(true);
    expect(parsed.data.added).toBe(1);
  });

  it("backup --demo 不写盘", async () => {
    const cap = capture();
    const code = await runCli(["backup", "--demo", "--format", "json"], cap.io);
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.data.dryRun).toBe(true);
  });

  it("restore --demo 不写盘", async () => {
    const cap = capture();
    const code = await runCli(
      ["restore", "--from", "/tmp/demo-backup", "--target", "/tmp/demo-restore", "--demo", "--format", "json"],
      cap.io
    );
    expect(code).toBe(0);
    const parsed = JSON.parse(cap.stdout);
    expect(parsed.data.dryRun).toBe(true);
  });
});
