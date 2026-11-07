import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import { collectVaultPages, resolveVaultRoot } from "@/lib/services/vault-import";

function writePage(dir: string, file: string, fm: string) {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, file), fm, "utf8");
}

describe("vault-import collect", () => {
  it("只收集 geo_publish 且非 low confidence 的页", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vault-"));
    writePage(
      path.join(root, "概念"),
      "keep.md",
      `---
title: Keep
slug: keep
type: concept
geo_publish: true
---
body
`
    );
    writePage(
      path.join(root, "概念"),
      "skip-geo.md",
      `---
title: Skip
slug: skip-geo
geo_publish: false
---
x
`
    );
    writePage(
      path.join(root, "概念"),
      "skip-low.md",
      `---
title: Low
slug: skip-low
geo_publish: true
confidence: low
---
x
`
    );
    const { pages, skipped } = collectVaultPages("ai-wiki", root);
    expect(pages.map((p) => p.slug)).toEqual(["keep"]);
    expect(skipped).toBe(2);
    expect(pages[0].frontmatter.type).toBe("concept");
    expect(pages[0].frontmatter.vault_source).toBe("概念/keep.md");
  });

  it("概念目录按 frontmatter 保留 glossary；主题默认 thread", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vault-"));
    writePage(
      path.join(root, "概念"),
      "mcp.md",
      `---
title: MCP
slug: mcp
type: glossary
geo_publish: true
---
term
`
    );
    writePage(
      path.join(root, "主题"),
      "线索.md",
      `---
title: 线索
slug: a-thread
geo_publish: true
---
body
`
    );
    const { pages } = collectVaultPages("ai-wiki", root);
    expect(pages.find((p) => p.slug === "mcp")?.frontmatter.type).toBe("glossary");
    expect(pages.find((p) => p.slug === "a-thread")?.frontmatter.type).toBe("thread");
  });

  it("Fanc 扫资产目录，不扫产品与人物", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "vault-"));
    writePage(
      path.join(root, "07_个股档案"),
      "gold.md",
      `---
title: 黄金
slug: gold
type: asset
geo_publish: true
---
gold
`
    );
    writePage(
      path.join(root, "产品"),
      "wrong.md",
      `---
title: Wrong
slug: wrong
type: product
geo_publish: true
---
x
`
    );
    writePage(
      path.join(root, "人物"),
      "person.md",
      `---
title: Person
slug: person
geo_publish: true
---
x
`
    );
    const { pages } = collectVaultPages("fanc-wiki", root);
    expect(pages.map((p) => p.slug)).toEqual(["gold"]);
    expect(pages[0].frontmatter.vault_source).toBe("07_个股档案/gold.md");
  });

  it("显式 --root 优先于环境变量", () => {
    expect(resolveVaultRoot("ai-wiki", "/tmp/explicit")).toBe("/tmp/explicit");
  });
});
