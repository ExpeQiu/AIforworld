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
});
