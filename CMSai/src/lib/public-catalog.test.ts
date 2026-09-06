import { describe, expect, it } from "vitest";
import { catalogGroupFor, sortCatalog, toCatalogItem } from "@/lib/public-catalog";

describe("public catalog", () => {
  it("按集合映射 group", () => {
    expect(catalogGroupFor("hub")).toBe("hub");
    expect(catalogGroupFor("techIP")).toBe("tech-ip");
    expect(catalogGroupFor("media")).toBeNull();
  });

  it("从文档组装卡片并按 order 排序", () => {
    const a = toCatalogItem({
      slug: "b",
      collection: "hub",
      title: "B",
      frontmatter: JSON.stringify({ summary: "s", subtitle: "sub", image: "/x", order: 2 }),
    });
    const b = toCatalogItem({
      slug: "a",
      collection: "hub",
      title: "A",
      frontmatter: JSON.stringify({ summary: "s", order: 1 }),
    });
    const sorted = sortCatalog([a!, b!]);
    expect(sorted.map((i) => i.slug)).toEqual(["a", "b"]);
  });
});
