import path from "path";
import { describe, expect, it } from "vitest";
import { loadKnowledgeSpace, resolveKnowledgeSpacePath } from "@/lib/knowledge-space";

describe("knowledge-space", () => {
  it("读到八站与跨站桥", () => {
    const filePath = resolveKnowledgeSpacePath();
    expect(path.basename(filePath)).toBe("knowledge-space.yml");
    const space = loadKnowledgeSpace(filePath);
    expect(space.id).toBe("aiforworldspace");
    expect(space.sites.map((s) => s.id)).toEqual([
      "cmsai",
      "aiforworld",
      "ai-wiki",
      "autocar-wiki",
      "fanc-wiki",
      "os-wiki",
      "resume",
      "products",
    ]);
    expect(space.layers.map((l) => l.id)).toEqual(["ops", "portal", "wiki", "person", "catalog"]);
    expect(space.sites.find((s) => s.id === "products")?.public_url).toBe("https://pd.aiforworld.cn");
    expect(space.sites.find((s) => s.id === "resume")?.kind).toBe("resume");
    expect(space.sites.find((s) => s.id === "resume")?.dir).toBe("personal");
    expect(space.bridges.length).toBeGreaterThanOrEqual(8);
    expect(space.sites.find((s) => s.id === "fanc-wiki")?.domains?.map((d) => d.key)).toContain(
      "organization"
    );
    expect(space.sites.find((s) => s.id === "ai-wiki")?.vault_rel).toBe("wiki");
    expect(space.sites.find((s) => s.id === "autocar-wiki")?.vault_rel).toBe("autocar-wiki");
    expect(space.sites.find((s) => s.id === "fanc-wiki")?.vault_rel).toBe("fanc-wiki");
    expect(space.sites.find((s) => s.id === "os-wiki")?.vault_rel).toBe("OS-wiki");
    expect(space.sites.find((s) => s.id === "os-wiki")?.domains?.map((d) => d.key)).toEqual([
      "organization",
      "strategy",
      "talent",
      "company",
    ]);
  });
});
