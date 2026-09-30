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
  });

  it("按站列出集合", () => {
    expect(listCollections("aiforworld")).toContain("hub");
    expect(listCollections("resume")).toEqual(["profile", "stages", "boards", "skills", "products", "projects"]);
    expect(listCollections("fanc-wiki")).toContain("assets");
    expect(listCollections("fanc-wiki")).not.toContain("products");
  });
});
