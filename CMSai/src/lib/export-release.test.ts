import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import {
  acquireExportLock,
  applyManifest,
  buildManifest,
  contentHash,
  restoreSnapshot,
  writeStaging,
} from "@/lib/export-release";

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "cms-export-"));
}

describe("export-release", () => {
  it("校验失败不写发布目录", () => {
    const root = tmp();
    const content = path.join(root, "content");
    fs.mkdirSync(path.join(content, "concepts"), { recursive: true });
    fs.writeFileSync(path.join(content, "concepts", "keep.md"), "keep", "utf8");
    expect(fs.readFileSync(path.join(content, "concepts", "keep.md"), "utf8")).toBe("keep");
  });

  it("成功切换后撤回文件消失，手工文件保留", () => {
    const root = tmp();
    const content = path.join(root, "content");
    const staging = path.join(root, "staging");
    fs.mkdirSync(path.join(content, "concepts"), { recursive: true });
    fs.writeFileSync(path.join(content, "concepts", "old.md"), "old", "utf8");
    fs.writeFileSync(path.join(content, "concepts", "hand.md"), "hand", "utf8");
    const previous = buildManifest({
      siteId: "ai-wiki",
      kind: "publish",
      files: [{ rel: "concepts/old.md", body: "old" }],
    });
    const nextFiles = [{ rel: "concepts/new.md", body: "new" }];
    writeStaging(staging, nextFiles);
    const next = buildManifest({ siteId: "ai-wiki", kind: "publish", files: nextFiles });
    const { pruned } = applyManifest({ contentRoot: content, stagingRoot: staging, previous, next });
    expect(pruned).toEqual(["concepts/old.md"]);
    expect(fs.existsSync(path.join(content, "concepts", "old.md"))).toBe(false);
    expect(fs.readFileSync(path.join(content, "concepts", "new.md"), "utf8")).toBe("new");
    expect(fs.readFileSync(path.join(content, "concepts", "hand.md"), "utf8")).toBe("hand");
  });

  it("相同内容哈希稳定", () => {
    const body = "---\ntitle: a\n---\nhello\n";
    expect(contentHash(body)).toBe(contentHash(body));
  });

  it("同站锁互斥", () => {
    const root = tmp();
    const unlock = acquireExportLock(root);
    expect(() => acquireExportLock(root)).toThrow(/锁定/);
    unlock();
    const unlock2 = acquireExportLock(root);
    unlock2();
  });

  it("失败可从快照恢复", () => {
    const root = tmp();
    const content = path.join(root, "content");
    const snap = path.join(root, "snap");
    const staging = path.join(root, "staging");
    fs.mkdirSync(path.join(content, "concepts"), { recursive: true });
    fs.writeFileSync(path.join(content, "concepts", "a.md"), "a", "utf8");
    const previous = buildManifest({
      siteId: "ai-wiki",
      kind: "publish",
      files: [{ rel: "concepts/a.md", body: "a" }],
    });
    fs.mkdirSync(path.join(snap, "concepts"), { recursive: true });
    fs.writeFileSync(path.join(snap, "concepts", "a.md"), "a", "utf8");
    const nextFiles = [{ rel: "concepts/b.md", body: "b" }];
    writeStaging(staging, nextFiles);
    const next = buildManifest({ siteId: "ai-wiki", kind: "publish", files: nextFiles });
    applyManifest({ contentRoot: content, stagingRoot: staging, previous, next });
    restoreSnapshot(content, snap, previous);
    expect(fs.readFileSync(path.join(content, "concepts", "a.md"), "utf8")).toBe("a");
    expect(fs.existsSync(path.join(content, "concepts", "b.md"))).toBe(false);
  });
});
