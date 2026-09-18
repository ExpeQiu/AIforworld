import fs from "fs";
import path from "path";
import { spawnSync } from "child_process";
import crypto from "crypto";
import { log } from "@/lib/logger";

export function resolveDatabaseFile(cwd = process.cwd()) {
  const raw = (process.env.DATABASE_URL || "file:../storage/cmsai.db").replace(/^file:/, "");
  if (path.isAbsolute(raw)) return raw;
  if (raw.startsWith("../")) return path.resolve(cwd, "prisma", raw);
  return path.resolve(cwd, raw);
}

export function defaultBackupDir(cwd = process.cwd(), now = new Date()) {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  return path.resolve(cwd, "..", "backups", `cmsai-${stamp}`);
}

export function isUnsafeRestoreTarget(target: string, cmsRoot: string, spaceRoot?: string) {
  const resolved = path.resolve(target);
  const blocked = [path.resolve(cmsRoot), path.resolve(cmsRoot, "storage")];
  if (spaceRoot) {
    blocked.push(path.resolve(spaceRoot), path.resolve(spaceRoot, "CMSai"));
  }
  return blocked.some((dir) => resolved === dir);
}

function sha256File(filePath: string) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function copyDir(src: string, dest: string, skip = new Set<string>()) {
  fs.mkdirSync(dest, { recursive: true });
  for (const name of fs.readdirSync(src)) {
    if (skip.has(name) || name.startsWith("cmsai.db")) continue;
    const from = path.join(src, name);
    const to = path.join(dest, name);
    const stat = fs.statSync(from);
    if (stat.isDirectory()) copyDir(from, to, skip);
    else fs.copyFileSync(from, to);
  }
}

export function backupCms(opts: {
  cwd?: string;
  dest?: string;
  spaceRoot?: string;
}): { dest: string; db: boolean; storage: boolean; files: number } {
  const cwd = opts.cwd || process.cwd();
  const dest = opts.dest || defaultBackupDir(cwd);
  fs.mkdirSync(path.join(dest, "cmsai"), { recursive: true });
  const dbFile = resolveDatabaseFile(cwd);
  let db = false;
  if (fs.existsSync(dbFile)) {
    const outDb = path.join(dest, "cmsai", "cmsai.db");
    const copied = spawnSync("sqlite3", [dbFile, `.backup '${outDb}'`], { encoding: "utf8" });
    if (copied.status !== 0) {
      fs.copyFileSync(dbFile, outDb);
      log("warn", "backup_db_copy_fallback", { dbFile });
    }
    db = true;
  } else {
    log("warn", "backup_db_missing", { dbFile });
  }

  const storage = path.join(cwd, "storage");
  let copiedStorage = false;
  if (fs.existsSync(storage)) {
    copyDir(storage, path.join(dest, "cmsai", "storage"), new Set(["cmsai.db", "cmsai.db-wal", "cmsai.db-shm"]));
    copiedStorage = true;
  }

  const spaceRoot = opts.spaceRoot || path.resolve(cwd, "..");
  const yml = path.join(spaceRoot, "architecture", "knowledge-space.yml");
  if (fs.existsSync(yml)) fs.copyFileSync(yml, path.join(dest, "knowledge-space.yml"));
  const paths = path.join(spaceRoot, "architecture", "content-paths.json");
  if (fs.existsSync(paths)) fs.copyFileSync(paths, path.join(dest, "content-paths.json"));
  const vaultMap = path.join(spaceRoot, "architecture", "vault-map.json");
  if (fs.existsSync(vaultMap)) fs.copyFileSync(vaultMap, path.join(dest, "vault-map.json"));
  const envEx = path.join(cwd, ".env.example");
  if (fs.existsSync(envEx)) fs.copyFileSync(envEx, path.join(dest, "cmsai.env.example"));

  const files = walkFiles(dest);
  const manifest = [
    `created_at=${new Date().toISOString()}`,
    `cwd=${cwd}`,
    ...files.map((f) => `${sha256File(f)}  ${path.relative(dest, f)}`),
  ].join("\n");
  fs.writeFileSync(path.join(dest, "MANIFEST.txt"), `${manifest}\n`, "utf8");
  log("info", "backup_done", { dest, db, storage: copiedStorage, files: files.length });
  return { dest, db, storage: copiedStorage, files: files.length };
}

function walkFiles(dir: string, acc: string[] = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walkFiles(full, acc);
    else acc.push(full);
  }
  return acc;
}

export function restoreCms(opts: {
  src: string;
  target: string;
  cmsRoot: string;
  spaceRoot?: string;
}): { target: string; db: boolean; storage: boolean } {
  if (!fs.existsSync(opts.src) || !fs.statSync(opts.src).isDirectory()) {
    throw new Error(`备份目录不存在: ${opts.src}`);
  }
  if (isUnsafeRestoreTarget(opts.target, opts.cmsRoot, opts.spaceRoot)) {
    throw new Error("拒绝覆盖当前业务目录");
  }
  fs.mkdirSync(path.join(opts.target, "CMSai", "storage"), { recursive: true });
  let db = false;
  const srcDb = path.join(opts.src, "cmsai", "cmsai.db");
  if (fs.existsSync(srcDb)) {
    fs.copyFileSync(srcDb, path.join(opts.target, "CMSai", "storage", "cmsai.db"));
    db = true;
  }
  let storage = false;
  const srcStorage = path.join(opts.src, "cmsai", "storage");
  if (fs.existsSync(srcStorage)) {
    copyDir(srcStorage, path.join(opts.target, "CMSai", "storage"));
    storage = true;
  }
  if (fs.existsSync(path.join(opts.src, "knowledge-space.yml"))) {
    fs.mkdirSync(path.join(opts.target, "architecture"), { recursive: true });
    fs.copyFileSync(
      path.join(opts.src, "knowledge-space.yml"),
      path.join(opts.target, "architecture", "knowledge-space.yml")
    );
  }
  if (fs.existsSync(path.join(opts.src, "content-paths.json"))) {
    fs.mkdirSync(path.join(opts.target, "architecture"), { recursive: true });
    fs.copyFileSync(
      path.join(opts.src, "content-paths.json"),
      path.join(opts.target, "architecture", "content-paths.json")
    );
  }
  if (fs.existsSync(path.join(opts.src, "vault-map.json"))) {
    fs.mkdirSync(path.join(opts.target, "architecture"), { recursive: true });
    fs.copyFileSync(
      path.join(opts.src, "vault-map.json"),
      path.join(opts.target, "architecture", "vault-map.json")
    );
  }
  if (fs.existsSync(path.join(opts.src, "MANIFEST.txt"))) {
    fs.copyFileSync(path.join(opts.src, "MANIFEST.txt"), path.join(opts.target, "MANIFEST.txt"));
  }
  log("info", "restore_done", { src: opts.src, target: opts.target, db, storage });
  return { target: opts.target, db, storage };
}
