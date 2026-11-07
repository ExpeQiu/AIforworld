import fs from "fs";
import os from "os";
import path from "path";
import { describe, expect, it } from "vitest";
import { backupCms, isUnsafeRestoreTarget, restoreCms } from "@/lib/services/backup";

function tmp(prefix: string) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

describe("backup restore isolation", () => {
  it("拒绝覆盖 CMS 根、storage 与工作区根", () => {
    const space = tmp("cms-space-");
    const cms = path.join(space, "CMSai");
    fs.mkdirSync(path.join(cms, "storage"), { recursive: true });
    expect(isUnsafeRestoreTarget(cms, cms, space)).toBe(true);
    expect(isUnsafeRestoreTarget(path.join(cms, "storage"), cms, space)).toBe(true);
    expect(isUnsafeRestoreTarget(space, cms, space)).toBe(true);
    expect(isUnsafeRestoreTarget(path.join(space, "logs", "restore-1"), cms, space)).toBe(false);
  });

  it("备份后可恢复到隔离目录且不碰业务目录", () => {
    const space = tmp("cms-space-");
    const cms = path.join(space, "CMSai");
    const storage = path.join(cms, "storage");
    fs.mkdirSync(storage, { recursive: true });
    fs.mkdirSync(path.join(space, "architecture"), { recursive: true });
    fs.writeFileSync(path.join(storage, "cmsai.db"), "db-bytes", "utf8");
    fs.writeFileSync(path.join(storage, "media.txt"), "pic", "utf8");
    fs.writeFileSync(path.join(space, "architecture", "knowledge-space.yml"), "sites: []\n", "utf8");

    const prevDb = process.env.DATABASE_URL;
    process.env.DATABASE_URL = `file:${path.join(storage, "cmsai.db")}`;
    try {
      const dest = path.join(space, "backups", "one");
      const result = backupCms({ cwd: cms, dest, spaceRoot: space });
      expect(result.db).toBe(true);
      expect(result.storage).toBe(true);
      expect(fs.existsSync(path.join(dest, "MANIFEST.txt"))).toBe(true);

      const target = path.join(space, "logs", "restore-one");
      restoreCms({ src: dest, target, cmsRoot: cms, spaceRoot: space });
      expect(fs.readFileSync(path.join(target, "CMSai", "storage", "cmsai.db"), "utf8")).toBe("db-bytes");
      expect(fs.readFileSync(path.join(cms, "storage", "cmsai.db"), "utf8")).toBe("db-bytes");
      expect(() => restoreCms({ src: dest, target: cms, cmsRoot: cms, spaceRoot: space })).toThrow(/拒绝覆盖/);
    } finally {
      if (prevDb === undefined) delete process.env.DATABASE_URL;
      else process.env.DATABASE_URL = prevDb;
    }
  });
});
