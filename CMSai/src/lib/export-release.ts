import fs from "fs";
import path from "path";
import crypto from "crypto";

export type ManifestFile = { rel: string; sha256: string };

export type ExportManifest = {
  version: string;
  siteId: string;
  kind: "publish" | "preview";
  files: Record<string, ManifestFile>;
  createdAt: string;
};

const MANIFEST_NAME = ".cms-manifest.json";
const LOCK_NAME = ".cms-export.lock";
const STALE_MS = 2 * 60 * 60 * 1000;

export function contentHash(text: string | Buffer) {
  return crypto.createHash("sha256").update(text).digest("hex");
}

export function makeVersion(now = new Date()) {
  return now.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
}

export function manifestPath(contentRoot: string) {
  return path.join(contentRoot, MANIFEST_NAME);
}

export function releasesDir(rootPath: string) {
  return path.join(rootPath, ".cms-releases");
}

export function stagingDir(rootPath: string, version: string) {
  return path.join(rootPath, ".cms-staging", version);
}

export function previewContentRoot(rootPath: string) {
  return path.join(rootPath, ".cms-preview", "content");
}

export function readManifest(contentRoot: string): ExportManifest | null {
  const file = manifestPath(contentRoot);
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8")) as ExportManifest;
  } catch {
    return null;
  }
}

export function writeManifest(contentRoot: string, manifest: ExportManifest) {
  fs.mkdirSync(contentRoot, { recursive: true });
  fs.writeFileSync(manifestPath(contentRoot), JSON.stringify(manifest, null, 2), "utf8");
}

export function buildManifest(opts: {
  siteId: string;
  kind: "publish" | "preview";
  files: Array<{ rel: string; body: string }>;
  version?: string;
  now?: Date;
}): ExportManifest {
  const files: Record<string, ManifestFile> = {};
  for (const file of opts.files) {
    files[file.rel] = { rel: file.rel, sha256: contentHash(file.body) };
  }
  return {
    version: opts.version || makeVersion(opts.now),
    siteId: opts.siteId,
    kind: opts.kind,
    files,
    createdAt: (opts.now || new Date()).toISOString(),
  };
}

function pidAlive(pid: number) {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export function acquireExportLock(rootPath: string): () => void {
  fs.mkdirSync(rootPath, { recursive: true });
  const lockPath = path.join(rootPath, LOCK_NAME);
  if (fs.existsSync(lockPath)) {
    const raw = fs.readFileSync(lockPath, "utf8").trim();
    const [pidRaw, tsRaw] = raw.split("\n");
    const pid = Number(pidRaw);
    const ts = Number(tsRaw);
    const stale = !Number.isFinite(ts) || Date.now() - ts > STALE_MS;
    if (Number.isFinite(pid) && pidAlive(pid) && !stale) {
      throw new Error(`站点导出锁定中 pid=${pid}`);
    }
    fs.unlinkSync(lockPath);
  }
  fs.writeFileSync(lockPath, `${process.pid}\n${Date.now()}`, { flag: "wx" });
  return () => {
    try {
      if (fs.existsSync(lockPath)) fs.unlinkSync(lockPath);
    } catch {
      /* ignore */
    }
  };
}

export function writeStaging(stagingRoot: string, files: Array<{ rel: string; body: string }>) {
  if (fs.existsSync(stagingRoot)) fs.rmSync(stagingRoot, { recursive: true, force: true });
  for (const file of files) {
    const full = path.join(stagingRoot, file.rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, file.body, "utf8");
  }
}

export function copyManaged(contentRoot: string, manifest: ExportManifest | null, destDir: string) {
  if (fs.existsSync(destDir)) fs.rmSync(destDir, { recursive: true, force: true });
  fs.mkdirSync(destDir, { recursive: true });
  if (!manifest) return;
  for (const rel of Object.keys(manifest.files)) {
    const src = path.join(contentRoot, rel);
    if (!fs.existsSync(src)) continue;
    const dest = path.join(destDir, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  const man = manifestPath(contentRoot);
  if (fs.existsSync(man)) fs.copyFileSync(man, path.join(destDir, MANIFEST_NAME));
}

export function applyManifest(opts: {
  contentRoot: string;
  stagingRoot: string;
  previous: ExportManifest | null;
  next: ExportManifest;
}): { pruned: string[] } {
  const pruned: string[] = [];
  for (const rel of Object.keys(opts.next.files)) {
    const src = path.join(opts.stagingRoot, rel);
    const dest = path.join(opts.contentRoot, rel);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
  if (opts.previous) {
    for (const rel of Object.keys(opts.previous.files)) {
      if (opts.next.files[rel]) continue;
      const dest = path.join(opts.contentRoot, rel);
      if (fs.existsSync(dest)) {
        fs.unlinkSync(dest);
        pruned.push(rel);
      }
    }
  }
  writeManifest(opts.contentRoot, opts.next);
  return { pruned };
}

export function restoreSnapshot(contentRoot: string, snapshotDir: string, previous: ExportManifest | null) {
  const current = readManifest(contentRoot);
  if (current) {
    for (const rel of Object.keys(current.files)) {
      if (previous?.files[rel]) continue;
      const dest = path.join(contentRoot, rel);
      if (fs.existsSync(dest)) fs.unlinkSync(dest);
    }
  }
  if (previous) {
    for (const rel of Object.keys(previous.files)) {
      const src = path.join(snapshotDir, rel);
      const dest = path.join(contentRoot, rel);
      if (!fs.existsSync(src)) continue;
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(src, dest);
    }
    writeManifest(contentRoot, previous);
  } else if (fs.existsSync(manifestPath(contentRoot))) {
    fs.unlinkSync(manifestPath(contentRoot));
  }
}

export function listReleaseVersions(rootPath: string): string[] {
  const dir = releasesDir(rootPath);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => fs.existsSync(path.join(dir, name, MANIFEST_NAME)) || fs.statSync(path.join(dir, name)).isDirectory())
    .sort();
}
