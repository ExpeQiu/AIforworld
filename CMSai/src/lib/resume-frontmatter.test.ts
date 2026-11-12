import { describe, expect, it } from "vitest";
import {
  buildResumeFrontmatter,
  resumeExtraYaml,
} from "@/lib/resume-frontmatter";
import { productPublicPath, resumeCollectionHref, resumePublicPath } from "@/lib/resume-labels";

describe("buildResumeFrontmatter", () => {
  it("profile 用 title 作 name，写入 headline/focus", () => {
    const fm = buildResumeFrontmatter({
      title: "Qbin",
      slug: "x",
      collection: "profile",
      headline: "专家",
      focus: "落地",
    });
    expect(fm).toMatchObject({
      slug: "profile",
      name: "Qbin",
      title: "Qbin",
      headline: "专家",
      focus: "落地",
      collection: "profile",
    });
  });

  it("products 控件字段覆盖 YAML 同名键", () => {
    const fm = buildResumeFrontmatter({
      title: "写作 Agent",
      slug: "writing-agent",
      collection: "products",
      line: "self",
      vendor: "自研",
      order: 2,
      stance: "owned",
      period: "2024 —",
      role: "产品",
      audience: "作者",
      summary: "摘要",
      modules: ["规划", "起草"],
      boundary: "边界",
      contribution: "贡献",
      related: ["skill-platform"],
      skills: ["product", "orchestration"],
      extra: {
        skills: ["stale"],
        wiki: [{ label: "Agent", site: "aiforworld", type: "hub", slug: "agent-systems" }],
      },
    });
    expect(fm.skills).toEqual(["product", "orchestration"]);
    expect(fm.modules).toEqual(["规划", "起草"]);
    expect(fm.wiki).toEqual([
      { label: "Agent", site: "aiforworld", type: "hub", slug: "agent-systems" },
    ]);
  });

  it("projects 写 highlight / boards / skills", () => {
    const fm = buildResumeFrontmatter({
      title: "企业知识库",
      slug: "enterprise-knowledge-qa",
      collection: "projects",
      stage: "agent-engineering",
      period: "2024-07 至 2025-07",
      highlight: true,
      featured_order: 1,
      summary: "摘要",
      domain: "knowledge",
      boards: ["ai-product"],
      skills: ["product"],
      products: ["knowledge-space"],
      extra: {
        evidence: [{ title: "门户", href: "https://example.com" }],
      },
    });
    expect(fm.highlight).toBe(true);
    expect(fm.featured_order).toBe(1);
    expect(fm.boards).toEqual(["ai-product"]);
    expect(fm.evidence).toEqual([{ title: "门户", href: "https://example.com" }]);
  });
});

describe("resumeExtraYaml", () => {
  it("剥离结构化字段，保留 domains / wiki", () => {
    const yamlText = resumeExtraYaml(
      {
        title: "AI全链路",
        slug: "ai-product",
        collection: "boards",
        summary: "摘要",
        short: "短",
        order: 3,
        domains: [{ key: "agent", name: "Agent" }],
      },
      "boards"
    );
    expect(yamlText).toContain("domains:");
    expect(yamlText).not.toContain("summary:");
    expect(yamlText).not.toContain("order:");
  });
});

describe("resume labels", () => {
  it("集合入口与前台路径", () => {
    expect(resumeCollectionHref("boards")).toBe("/projects");
    expect(resumeCollectionHref("stages")).toBe("/timeline");
    expect(resumePublicPath("projects", "skill-platform")).toBe("/projects/skill-platform");
    expect(productPublicPath("writing-agent")).toBe("/writing-agent");
    expect(resumePublicPath("profile", "profile")).toBe("/");
  });
});
