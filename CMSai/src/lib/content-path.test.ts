import { describe, expect, it } from "vitest";
import {
  collectionFromType,
  exportRelPath,
  listCollections,
  parseContentRelPath,
} from "@/lib/content-path";

describe("content-path", () => {
  it("type 映射到目录", () => {
    expect(collectionFromType("concept")).toBe("concepts");
    expect(collectionFromType("asset")).toBe("assets");
    expect(collectionFromType("compare")).toBe("compare");
  });

  it("导出相对路径", () => {
    expect(exportRelPath("concepts", "adas-overview")).toBe("concepts/adas-overview.md");
    expect(exportRelPath("articleSeries", "personal-agent-os")).toBe(
      "articles/series/personal-agent-os.md"
    );
    expect(exportRelPath("articles", "why-personal-agent", { series: "personal-agent-os" })).toBe(
      "articles/personal-agent-os/why-personal-agent.md"
    );
  });

  it("解析 content 相对路径", () => {
    expect(parseContentRelPath("products/brand-byd.md")).toEqual({
      collection: "products",
      slug: "brand-byd",
    });
    expect(parseContentRelPath("profile.md")).toEqual({
      collection: "profile",
      slug: "profile",
    });
    expect(exportRelPath("profile", "profile")).toBe("profile.md");
    expect(parseContentRelPath("articles/series/personal-agent-os.md")).toEqual({
      collection: "articleSeries",
      slug: "personal-agent-os",
    });
    expect(parseContentRelPath("articles/personal-agent-os/why-personal-agent.md")).toEqual({
      collection: "articles",
      slug: "why-personal-agent",
      series: "personal-agent-os",
    });
  });

  it("按站列出集合", () => {
    expect(listCollections("aiforworld")).toContain("hub");
    expect(listCollections("aiforworld")).toContain("articleSeries");
    expect(listCollections("aiforworld")).toContain("articles");
    expect(listCollections("resume")).toEqual(["profile", "stages", "boards", "skills", "projects"]);
    expect(listCollections("products")).toEqual(["products"]);
    expect(exportRelPath("products", "writing-agent", { siteId: "products" })).toBe("writing-agent.md");
    expect(parseContentRelPath("writing-agent.md", "products")).toEqual({
      collection: "products",
      slug: "writing-agent",
    });
    expect(listCollections("fanc-wiki")).toContain("assets");
    expect(listCollections("fanc-wiki")).not.toContain("products");
  });
});
