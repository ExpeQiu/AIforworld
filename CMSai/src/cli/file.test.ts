import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import { readDocFile } from "./file";

describe("readDocFile", () => {
  it("把 YAML 日期收成 YYYY-MM-DD 字符串", () => {
    const file = path.join(os.tmpdir(), `cmsai-fm-${Date.now()}.md`);
    fs.writeFileSync(
      file,
      `---
title: Date Coerce
slug: date-coerce
type: concept
domain: fundamentals
core_takeaway: x
last_updated: 2026-08-16
geo_publish: true
---

body
`,
      "utf8"
    );
    const doc = readDocFile(file);
    expect(doc.frontmatter.last_updated).toBe("2026-08-16");
    fs.unlinkSync(file);
  });
});
