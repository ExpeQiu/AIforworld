import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));

let cached = null;

function walkForArchitecture(start) {
  let dir = path.resolve(start);
  for (let i = 0; i < 8; i += 1) {
    const candidate = path.join(dir, "architecture", "content-paths.json");
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  return null;
}

/** 路径表真源是仓库 architecture/content-paths.json。独立部署时可设 CONTENT_PATHS_FILE，或把该文件放在进程工作目录。 */
export function resolveContentPathsFile() {
  const explicit = process.env.CONTENT_PATHS_FILE;
  if (explicit) {
    const file = path.resolve(explicit);
    if (fs.existsSync(file)) return file;
  }
  const fromCwd = walkForArchitecture(process.cwd());
  if (fromCwd) return fromCwd;
  const fromModule = walkForArchitecture(here);
  if (fromModule) return fromModule;
  const local = path.resolve(process.cwd(), "content-paths.json");
  if (fs.existsSync(local)) return local;
  return null;
}

export function resetContentPathCache() {
  cached = null;
}

export function loadContentPathTemplates() {
  const file = resolveContentPathsFile();
  if (!file) return {};
  if (cached?.file === file) return cached.map;
  const map = JSON.parse(fs.readFileSync(file, "utf8"));
  cached = { file, map };
  return map;
}

export function pathForContentType(type, slug, templates = loadContentPathTemplates()) {
  const tpl = templates?.[type];
  if (typeof tpl !== "string" || !slug) return null;
  return tpl.replaceAll("{slug}", String(slug));
}

export function joinWikiHref({ useLocal, localUrl, publicUrl, type, slug, templates }) {
  const hrefPath = pathForContentType(type, slug, templates);
  const baseRaw = useLocal ? localUrl || publicUrl : publicUrl || localUrl;
  if (!hrefPath || !baseRaw || !slug) return null;
  return `${String(baseRaw).replace(/\/$/, "")}${hrefPath}`;
}
