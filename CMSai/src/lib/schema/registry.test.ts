import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { inferResumeCollection } from "@/lib/content-path";
import { describeSiteSchema, missingRelated, parseFrontmatter } from "@/lib/schema/registry";
import { normalizeFrontmatter } from "@/lib/utils";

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
    if (result.success && "vault_source" in result.data) {
      expect(result.data.vault_source).toBe("概念/Agent-Loop.md");
    }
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

  it("接受 articles 系列与正文", () => {
    const series = parseFrontmatter("aiforworld", {
      title: "Personal Agent OS",
      slug: "personal-agent-os",
      collection: "articleSeries",
      summary: "系列",
      tech_ips: ["personal-agent"],
      order: 1,
    });
    expect(series.success).toBe(true);

    const post = parseFrontmatter("aiforworld", {
      title: "为什么需要 Personal Agent",
      slug: "why-personal-agent",
      collection: "articles",
      series: "personal-agent-os",
      part: 1,
      tech_ips: ["personal-agent"],
    });
    expect(post.success).toBe(true);

    const missingSeries = parseFrontmatter("aiforworld", {
      title: "缺系列",
      slug: "missing-series",
      collection: "articles",
    });
    expect(missingSeries.success).toBe(false);
  });
});

describe("resume schema", () => {
  it("接受个人简介", () => {
    const result = parseFrontmatter("resume", {
      collection: "profile",
      slug: "profile",
      title: "Qbin",
      name: "Qbin",
      headline: "从汽车服务到 AI 推广",
      focus: "汽车与 AI",
    });
    expect(result.success).toBe(true);
  });

  it("现有 personal Markdown 能通过履历 schema", () => {
    const root = path.resolve(process.cwd(), "../personal/content");
    expect(fs.existsSync(root)).toBe(true);
    const errors: string[] = [];
    const walk = (dir: string) => {
      for (const name of fs.readdirSync(dir)) {
        const full = path.join(dir, name);
        if (fs.statSync(full).isDirectory()) {
          walk(full);
          continue;
        }
        if (!name.endsWith(".md")) continue;
        const rel = path.relative(root, full);
        const collection = inferResumeCollection(full);
        if (!collection) {
          errors.push(`${rel}: 无法识别集合`);
          continue;
        }
        const parsed = matter(fs.readFileSync(full, "utf8"));
        const data = normalizeFrontmatter(parsed.data) as Record<string, unknown>;
        data.collection = collection;
        data.slug = String(data.slug || (collection === "profile" ? "profile" : ""));
        data.title = String(data.title || data.name || "");
        if (collection === "profile") data.name = String(data.name || data.title);
        const result = parseFrontmatter("resume", data);
        if (!result.success) errors.push(`${rel}: ${result.error}`);
      }
    };
    walk(root);
    expect(errors).toEqual([]);
  });
});

describe("describeSiteSchema", () => {
  it("给出 AI Wiki 必填与枚举", () => {
    const desc = describeSiteSchema("ai-wiki");
    expect(desc?.required).toContain("core_takeaway");
    expect(desc?.domains).toContain("fundamentals");
  });

  it("给出履历集合", () => {
    const desc = describeSiteSchema("resume");
    expect(desc?.collections).toContain("projects");
    expect(desc?.collections).toContain("profile");
  });

  it("产品站必填含落地页与业务字段", () => {
    const desc = describeSiteSchema("products");
    expect(desc?.required).toEqual(
      expect.arrayContaining(["line", "vendor", "skills", "page", "summary"])
    );
    expect(desc?.required).not.toContain("wiki");
    expect(desc?.lines).toEqual(["self", "sap", "scrm"]);
    expect(desc?.themes).toContain("writing");
  });
});

describe("products schema", () => {
  it("现有产品 Markdown 能通过 schema", () => {
    const root = path.resolve(process.cwd(), "../products/content");
    expect(fs.existsSync(root)).toBe(true);
    const errors: string[] = [];
    for (const name of fs.readdirSync(root)) {
      if (!name.endsWith(".md")) continue;
      const parsed = matter(fs.readFileSync(path.join(root, name), "utf8"));
      const data = normalizeFrontmatter(parsed.data) as Record<string, unknown>;
      data.collection = "products";
      data.slug = String(data.slug || name.replace(/\.md$/, ""));
      data.title = String(data.title || "");
      const result = parseFrontmatter("products", data);
      if (!result.success) errors.push(`${name}: ${result.error}`);
    }
    expect(errors).toEqual([]);
  });
});

describe("missingRelated", () => {
  it("找出不存在的 slug", () => {
    const missing = missingRelated(["a", "b"], new Set(["a"]));
    expect(missing).toEqual(["b"]);
  });
});
