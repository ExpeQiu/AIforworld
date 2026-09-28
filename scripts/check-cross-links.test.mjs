import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { checkCrossLinks } from "./check-cross-links.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");

function write(root, rel, body) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, body);
}

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "cross-links-"));
  fs.mkdirSync(path.join(root, "architecture"), { recursive: true });
  fs.copyFileSync(
    path.join(repoRoot, "architecture/content-paths.json"),
    path.join(root, "architecture/content-paths.json"),
  );
  write(
    root,
    "architecture/knowledge-space.yml",
    `sites:
  - id: wiki-a
    dir: wiki-a
    local_url: http://127.0.0.1:4321
    public_url: https://wiki-a.example
    domains:
      - { key: fundamentals, name: 基础 }
  - id: wiki-empty
    dir: wiki-empty
    local_url: http://127.0.0.1:4399
    public_url: https://empty.example
    domains:
      - { key: fundamentals, name: 基础 }
  - id: portal
    dir: portal
    local_url: http://127.0.0.1:3010
    public_url: https://portal.example
  - id: loop
    dir: loop
    local_url: http://127.0.0.1:9
    public_url: http://127.0.0.1:9
bridges:
  - id: theme
    from: { site: wiki-empty, ref: fundamentals }
    to: { site: wiki-a, ref: concepts/shared }
`,
  );
  write(root, "wiki-a/content/concepts/shared.md", "---\nslug: shared\n---\n");
  write(root, "wiki-a/content/guides/other.md", "---\nslug: other\n---\n");
  write(
    root,
    "personal/content/projects/wrong.md",
    "---\nwiki:\n  - { label: 错类型, site: wiki-a, type: guide, slug: shared }\n---\n",
  );
  write(
    root,
    "personal/content/projects/ok.md",
    "---\nwiki:\n  - { label: 对类型, site: wiki-a, type: concept, slug: shared }\n---\n",
  );
  write(
    root,
    "personal/content/projects/gone.md",
    "---\nwiki:\n  - { label: 缺失, site: wiki-a, type: concept, slug: missing }\n---\n",
  );
  write(
    root,
    "personal/content/projects/empty.md",
    "---\nwiki:\n  - { label: 未验证, site: wiki-empty, type: concept, slug: shared }\n---\n",
  );
  write(
    root,
    "personal/content/products/box.md",
    "---\nwiki:\n  - { label: 产品, site: wiki-a, type: concept, slug: shared }\n---\n",
  );
  return root;
}

describe("cross links", () => {
  it("fails the same slug in the wrong type and reports missing content as unverified", () => {
    const root = fixture();
    const result = checkCrossLinks({ root, publicMode: true, requireTargets: false });
    assert.match(result.errors.join("\n"), /personal\/projects\/wrong\.md/);
    assert.match(result.errors.join("\n"), /类型不匹配/);
    assert.match(result.errors.join("\n"), /personal\/projects\/gone\.md/);
    assert.match(result.unverified.join("\n"), /personal\/projects\/empty\.md/);
    assert.match(result.unverified.join("\n"), /未验证/);
    assert.equal(result.errors.some((line) => line.includes("personal/products/box.md")), false);
    assert.equal(result.errors.some((line) => line.includes("personal/projects/ok.md")), false);
    assert.equal(result.errors.some((line) => line.includes("bridges/theme")), false);
  });

  it("rejects a production base that points at loopback", () => {
    const root = fixture();
    write(root, "loop/content/hub/page.md", "---\nslug: page\n---\n");
    write(
      root,
      "personal/content/projects/loop.md",
      "---\nwiki:\n  - { label: 回环, site: loop, type: hub, slug: page }\n---\n",
    );
    const result = checkCrossLinks({ root, publicMode: true, requireTargets: false });
    assert.match(result.errors.join("\n"), /回环/);
  });

  it("keeps the repository check passing in daily mode", () => {
    const result = checkCrossLinks({ root: repoRoot, publicMode: false, requireTargets: false });
    assert.deepEqual(result.errors, []);
  });

  it("exits non-zero for publish acceptance when targets are unverified", () => {
    const root = fixture();
    const script = path.join(repoRoot, "scripts/check-cross-links.mjs");
    const child = spawnSync(process.execPath, [script], {
      cwd: repoRoot,
      env: {
        ...process.env,
        CROSS_LINK_ROOT: root,
        CROSS_LINK_REQUIRE_TARGETS: "true",
        CROSS_LINK_PUBLIC: "true",
      },
      encoding: "utf8",
    });
    assert.notEqual(child.status, 0);
    assert.match(`${child.stdout}\n${child.stderr}`, /未验证/);
    assert.match(`${child.stdout}\n${child.stderr}`, /offline-only/);
  });
});
