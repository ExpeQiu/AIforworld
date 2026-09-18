import { describe, expect, it } from "vitest";
import { describeSiteSchema, missingRelated, parseFrontmatter } from "@/lib/schema/registry";

describe("parseFrontmatter", () => {
  it("接受 AI Wiki 合法字段", () => {
    const result = parseFrontmatter("ai-wiki", {
      title: "Agent Loop",
      slug: "agent-loop",
      type: "concept",
      domain: "fundamentals",
      core_takeaway: "循环调用工具直到停止",
      last_updated: "2026-08-16",
      geo_publish: true,
      schema_type: "TechArticle",
      vault_source: "概念/Agent-Loop.md",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.vault_source).toBe("概念/Agent-Loop.md");
  });

  it("拒绝 Autocar 非法 domain", () => {
    const result = parseFrontmatter("autocar-wiki", {
      title: "ADAS",
      slug: "adas-overview",
      type: "concept",
      domain: "fundamentals",
      core_takeaway: "x",
      last_updated: "2026-08-16",
    });
    expect(result.success).toBe(false);
  });

  it("接受 Fanc asset 页", () => {
    const result = parseFrontmatter("fanc-wiki", {
      title: "黄金",
      slug: "gold",
      type: "asset",
      domain: "inflation",
      core_takeaway: "抗通胀资产",
      last_updated: "2026-08-16",
      asset_kind: "asset_class",
      region: "global",
    });
    expect(result.success).toBe(true);
  });

  it("接受 Aiforworld 门户文档", () => {
    const result = parseFrontmatter("aiforworld", {
      title: "Agent 系统",
      slug: "agent-systems",
      collection: "hub",
      summary: "从工具到协作",
      group: "hub",
      order: 1,
    });
    expect(result.success).toBe(true);
  });
});

describe("describeSiteSchema", () => {
  it("给出 AI Wiki 必填与枚举", () => {
    const desc = describeSiteSchema("ai-wiki");
    expect(desc?.required).toContain("core_takeaway");
    expect(desc?.domains).toContain("fundamentals");
  });
});

describe("missingRelated", () => {
  it("找出不存在的 slug", () => {
    const missing = missingRelated(["a", "b"], new Set(["a"]));
    expect(missing).toEqual(["b"]);
  });
});
