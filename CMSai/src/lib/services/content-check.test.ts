import { describe, expect, it } from "vitest";
import {
  missingExportIssues,
  productLinkIssues,
  publishedExportRels,
  relatedIssues,
  staleExportIssues,
  type CheckDoc,
  type DocRef,
} from "@/lib/services/content-check";

const published = (slug: string, related?: string[]): CheckDoc => ({
  slug,
  collection: "concepts",
  status: "PUBLISHED",
  frontmatter: {
    type: "concept",
    related,
  },
});

describe("content-check", () => {
  it("related 指向不存在的已发布 slug 记为错误", () => {
    const issues = relatedIssues("ai-wiki", [
      published("agent-loop", ["missing-doc"]),
      published("ok-page"),
    ]);
    expect(issues).toHaveLength(1);
    expect(issues[0].level).toBe("error");
    expect(issues[0].slug).toBe("agent-loop");
    expect(issues[0].message).toContain("missing-doc");
  });

  it("related 指向已发布文档则通过", () => {
    const issues = relatedIssues("ai-wiki", [
      published("agent-loop", ["ok-page"]),
      published("ok-page"),
    ]);
    expect(issues).toEqual([]);
  });

  it("草稿 related 不参与检查", () => {
    const issues = relatedIssues("ai-wiki", [
      {
        slug: "draft",
        collection: "concepts",
        status: "DRAFT",
        frontmatter: { type: "concept", related: ["ghost"] },
      },
    ]);
    expect(issues).toEqual([]);
  });

  it("清单中已撤回文件记为过期", () => {
    const rels = publishedExportRels([published("keep")]);
    const issues = staleExportIssues("ai-wiki", rels, ["concepts/keep.md", "concepts/old.md"]);
    expect(issues.map((i) => i.rel)).toEqual(["concepts/old.md"]);
    expect(issues[0].level).toBe("error");
  });

  it("产品 skills 与 wiki 断链记为错误", () => {
    const doc: CheckDoc = {
      slug: "writing-agent",
      collection: "products",
      status: "PUBLISHED",
      frontmatter: {
        skills: ["product", "missing-skill"],
        wiki: [
          { label: "枢纽", site: "aiforworld", type: "hub", slug: "agent-systems" },
          { label: "缺页", site: "autocar-wiki", type: "concept", slug: "missing" },
        ],
      },
    };
    const refs: DocRef[] = [
      { siteId: "resume", collection: "skills", slug: "product", status: "PUBLISHED" },
      { siteId: "aiforworld", collection: "hub", slug: "agent-systems", status: "PUBLISHED" },
    ];
    const issues = productLinkIssues([doc], refs);
    expect(issues.map((issue) => issue.message)).toEqual([
      "skills 在履历站不存在: missing-skill",
      "wiki 不存在: autocar-wiki/concept/missing",
    ]);
  });

  it("已发布但磁盘没有对应文件记为警告", () => {
    const rels = publishedExportRels([published("keep")]);
    const issues = missingExportIssues("ai-wiki", rels, new Set(["concepts/other.md"]));
    expect(issues).toHaveLength(1);
    expect(issues[0].level).toBe("warn");
    expect(issues[0].rel).toBe("concepts/keep.md");
  });
});
