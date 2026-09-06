import { describe, expect, it } from "vitest";
import { prepareDocumentPayload } from "@/lib/services/documents";

describe("prepareDocumentPayload", () => {
  it("接受 AI Wiki 合法字段并映射 collection", () => {
    const result = prepareDocumentPayload("ai-wiki", {
      slug: "agent-loop",
      title: "Agent Loop",
      body: "循环调用工具",
      status: "DRAFT",
      frontmatter: {
        type: "concept",
        domain: "fundamentals",
        core_takeaway: "循环调用工具直到停止",
        last_updated: "2026-08-16",
        geo_publish: true,
        schema_type: "TechArticle",
      },
    });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.collection).toBe("concepts");
  });

  it("拒绝未知站点", () => {
    const result = prepareDocumentPayload("no-such-site", {
      slug: "x",
      title: "x",
      body: "",
      status: "DRAFT",
      frontmatter: {},
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("validation");
  });

  it("拒绝缺字段", () => {
    const result = prepareDocumentPayload("ai-wiki", {
      slug: "x",
      title: "x",
      body: "",
      status: "DRAFT",
      frontmatter: { type: "concept" },
    });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.code).toBe("validation");
  });
});
