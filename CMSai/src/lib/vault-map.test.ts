import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import { loadVaultMap, resolveVaultMapPath, describeVaultBinding, resolveVaultRoot } from "@/lib/vault-map";

describe("vault-map", () => {
  it("三 Wiki 都有中文目录映射", () => {
    const filePath = resolveVaultMapPath();
    expect(path.basename(filePath)).toBe("vault-map.json");
    const map = loadVaultMap(filePath);
    expect(map.sites["ai-wiki"].vault_rel).toBe("wiki");
    expect(map.sites["ai-wiki"].folders.map((f) => f.vault)).toEqual(["概念", "产品", "对比", "指南", "主题"]);
    expect(map.sites["autocar-wiki"].vault_rel).toBe("autocar-wiki");
    expect(map.sites["fanc-wiki"].folders.map((f) => f.vault)).toContain("资产");
    expect(map.sites["fanc-wiki"].folders.map((f) => f.vault)).not.toContain("产品");
    expect(map.ignore_dirs).toEqual(expect.arrayContaining(["来源摘要", "人物"]));
  });

  it("describe 给出 content 目录与 URL", () => {
    const binding = describeVaultBinding("ai-wiki");
    expect(binding?.folders.find((f) => f.vault === "概念")?.content).toEqual(["concepts", "glossary"]);
    expect(binding?.folders.find((f) => f.vault === "主题")?.types).toEqual(["thread", "topic"]);
    expect(binding?.folders.find((f) => f.vault === "概念")?.urls[0]).toContain("/concepts/{slug}/");
  });

  it("显式 --root 优先于环境变量", () => {
    expect(resolveVaultRoot("ai-wiki", "/tmp/explicit")).toBe("/tmp/explicit");
  });
});
