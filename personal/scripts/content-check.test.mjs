import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { checkPersonalContent } from "./content-check.mjs";

const SITES = {
  aiforworld: { local_url: "http://127.0.0.1:3010", public_url: "https://www.aiforworld.cn" },
  "ai-wiki": { local_url: "http://127.0.0.1:4321", public_url: "https://aiwiki.aiforworld.cn" },
};
const PATHS = { hub: "/hub/{slug}", concept: "/concepts/{slug}/" };

function write(root, rel, body) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, body);
}

function baseTree(root) {
  write(root, "profile.md", "---\nname: 甲\nheadline: 定位\nfocus: 汽车\n---\n正文\n");
  write(
    root,
    "stages/work.md",
    '---\ntitle: 阶段\nslug: work\nperiod_start: 2020-01\nperiod_end: ""\norg: 团队\nrole: 负责\norder: 1\n---\n',
  );
  write(
    root,
    "boards/auto.md",
    "---\ntitle: 汽车\nslug: auto\norder: 1\nshort: 汽车\nsummary: 摘要\ndomains:\n  - { key: dealer, name: 经销商 }\n---\n",
  );
  write(root, "skills/delivery.md", "---\ntitle: 交付\nslug: delivery\norder: 1\nsummary: 摘要\n---\n");
  write(
    root,
    "products/box.md",
    "---\ntitle: 盒子\nslug: box\nline: self\nvendor: 自研\norder: 1\nstance: owned\nperiod: 2024\nrole: 负责\naudience: 用户\nsummary: 摘要\nmodules:\n  - 模块\nboundary: 边界\ncontribution: 贡献\nrelated: []\nskills: [delivery]\n---\n",
  );
  write(
    root,
    "projects/case.md",
    "---\ntitle: 案例\nslug: case\nstage: work\nperiod: 2024\nhighlight: false\nboards: [auto]\ndomain: dealer\nskills: [delivery]\nproducts: []\nsummary: 摘要\n---\n",
  );
}

function run(root) {
  return checkPersonalContent(root, { paths: PATHS, sites: SITES, useLocal: false, minSkills: 0 });
}

function fields(result, file) {
  return result.errors.filter((error) => error.file === file).map((error) => error.field);
}

describe("personal content checks", () => {
  it("accepts a minimal valid tree and does not rewrite it", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "personal-content-"));
    baseTree(root);
    const before = fs.readFileSync(path.join(root, "projects/case.md"), "utf8");
    const result = run(root);
    assert.deepEqual(result.errors, []);
    assert.equal(fs.readFileSync(path.join(root, "projects/case.md"), "utf8"), before);
  });

  it("allows the same slug in different collections", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "personal-content-"));
    baseTree(root);
    write(root, "projects/delivery.md", "---\ntitle: 同名项目\nslug: delivery\nstage: work\nperiod: 2024\nhighlight: false\nboards: [auto]\ndomain: dealer\nskills: [delivery]\nproducts: []\nsummary: 摘要\n---\n");
    assert.deepEqual(run(root).errors, []);
  });

  it("reports both files when a slug repeats inside one collection", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "personal-content-"));
    baseTree(root);
    write(root, "projects/copy.md", "---\ntitle: 副本\nslug: case\nstage: work\nperiod: 2024\nhighlight: false\nboards: [auto]\ndomain: dealer\nskills: [delivery]\nproducts: []\nsummary: 摘要\n---\n");
    const result = run(root);
    const slugErrors = result.errors.filter((error) => error.field === "slug");
    assert.equal(slugErrors.length, 2);
    assert.ok(slugErrors.some((error) => error.file === "projects/case.md"));
    assert.ok(slugErrors.some((error) => error.file === "projects/copy.md"));
  });

  it("rejects an unknown stage, a mixed board list, an empty array item and a bad protocol", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "personal-content-"));
    baseTree(root);
    write(
      root,
      "projects/bad.md",
      `---
title: 坏案例
slug: bad
stage: missing-stage
period: 2024
highlight: false
boards: [auto, missing-board]
domain: dealer
skills: [delivery, ""]
products: []
summary: 摘要
evidence:
  - { title: 坏链, href: "javascript:alert(1)" }
---
`,
    );
    const result = run(root);
    const got = fields(result, "projects/bad.md");
    assert.ok(got.includes("stage"));
    assert.ok(got.includes("boards"));
    assert.ok(got.includes("skills[1]"));
    assert.ok(got.includes("evidence[0].href"));
  });

  it("requires evidence on featured cases and rejects self-related products and unknown wiki sites", () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), "personal-content-"));
    baseTree(root);
    write(
      root,
      "projects/featured.md",
      "---\ntitle: 代表\nslug: featured\nstage: work\nperiod: 2024\nhighlight: true\nfeatured_order: 1\nboards: [auto]\ndomain: dealer\nskills: [delivery]\nproducts: []\nsummary: 摘要\n---\n",
    );
    write(
      root,
      "products/loop.md",
      "---\ntitle: 自指\nslug: loop\nline: nope\nvendor: 自研\norder: 2\nstance: owned\nperiod: 2024\nrole: 负责\naudience: 用户\nsummary: 摘要\nmodules:\n  - 模块\nboundary: 边界\ncontribution: 贡献\nrelated: [loop]\nskills: [delivery]\nwiki:\n  - { label: 坏站, site: missing-site, type: hub, slug: x }\n---\n",
    );
    const result = run(root);
    const featured = fields(result, "projects/featured.md");
    assert.ok(featured.includes("role"));
    assert.ok(featured.includes("deliverables"));
    assert.ok(featured.includes("outcome"));
    assert.ok(featured.includes("evidence"));
    assert.ok(featured.includes("updated_at"));
    const product = fields(result, "products/loop.md");
    assert.ok(product.includes("line"));
    assert.ok(product.includes("related"));
    assert.ok(product.includes("wiki[0].site"));
  });

  it("accepts the repository content in local and public link modes", () => {
    const contentRoot = path.resolve(import.meta.dirname, "../content");
    const spaceFile = path.resolve(import.meta.dirname, "../../architecture/knowledge-space.yml");
    const sample = path.join(contentRoot, "projects/dealer-crm.md");
    const before = fs.readFileSync(sample, "utf8");
    for (const useLocal of [true, false]) {
      const result = checkPersonalContent(contentRoot, { spaceFile, useLocal });
      assert.deepEqual(
        result.errors,
        [],
        result.errors.map((error) => `${error.file} ${error.field}: ${error.message}`).join("\n"),
      );
    }
    assert.equal(fs.readFileSync(sample, "utf8"), before);
  });
});
