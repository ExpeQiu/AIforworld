#!/usr/bin/env node
/**
 * 跨站引用检查：skills、bridges、文章路径。生产构建禁止回环地址。
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const require = createRequire(path.join(ROOT, "personal/package.json"));
const yaml = require("js-yaml");
const matter = require("gray-matter");

const YML = process.env.KNOWLEDGE_SPACE_PATH || path.join(ROOT, "architecture/knowledge-space.yml");
const PATHS = JSON.parse(fs.readFileSync(path.join(ROOT, "architecture/content-paths.json"), "utf8"));

function templatePath(type, slug) {
  const tpl = PATHS[type];
  if (!tpl) return null;
  return tpl.replace("{slug}", slug);
}

function walkMd(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkMd(full, acc);
    else if (entry.name.endsWith(".md")) acc.push(full);
  }
  return acc;
}

function indexSite(site) {
  const dir = path.join(ROOT, site.dir, "content");
  const slugs = new Set();
  const files = {};
  const mdFiles = walkMd(dir);
  for (const full of mdFiles) {
    const rel = path.relative(dir, full).replace(/\\/g, "/");
    const slug = path.basename(full, ".md");
    slugs.add(slug);
    files[rel] = slug;
    try {
      const { data } = matter(fs.readFileSync(full, "utf8"));
      if (data.slug) slugs.add(String(data.slug));
    } catch {
      /* ignore */
    }
  }
  const domains = new Set((site.domains || site.map_domains || []).map((d) => d.key));
  if (site.collections) for (const c of site.collections) domains.add(c);
  return { slugs, files, domains, empty: mdFiles.length === 0 };
}

const space = yaml.load(fs.readFileSync(YML, "utf8"));
const sites = Object.fromEntries((space.sites || []).map((s) => [s.id, s]));
const index = Object.fromEntries((space.sites || []).map((s) => [s.id, indexSite(s)]));
const publicMode =
  process.env.CROSS_LINK_PUBLIC === "true" ||
  (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_WIKI_LOCAL !== "true");

let fail = 0;

function failAt(src, msg) {
  fail += 1;
  console.error(`[cross-links] FAIL ${src} ${msg}`);
}

function resolveRef(siteId, ref, src) {
  const site = sites[siteId];
  if (!site) {
    failAt(src, `未知站点 ${siteId}`);
    return;
  }
  const idx = index[siteId];
  if (idx.empty) {
    if (idx.domains.has(ref.split("/").pop()) || idx.domains.has(ref)) return;
    console.warn(`[cross-links] skip empty-content ${siteId}:${ref} (${src})`);
    return;
  }
  if (ref.includes("/")) {
    const slug = ref.split("/").pop();
    if (!idx.slugs.has(slug)) failAt(src, `文章不存在 ${siteId}:${ref}`);
    return;
  }
  if (idx.domains.has(ref) || idx.slugs.has(ref)) return;
  failAt(src, `目标不存在 ${siteId}:${ref}（非主题域也非文章）`);
}

for (const bridge of space.bridges || []) {
  resolveRef(bridge.from.site, bridge.from.ref, `bridges/${bridge.id}/from`);
  resolveRef(bridge.to.site, bridge.to.ref, `bridges/${bridge.id}/to`);
}

const projectDir = path.join(ROOT, "personal/content/projects");
if (fs.existsSync(projectDir)) {
  for (const file of fs.readdirSync(projectDir).filter((f) => f.endsWith(".md"))) {
    const { data } = matter(fs.readFileSync(path.join(projectDir, file), "utf8"));
    const wiki = Array.isArray(data.wiki)
      ? data.wiki
      : Array.isArray(data.skills) && data.skills.some((s) => s && typeof s === "object" && s.site)
        ? data.skills
        : [];
    for (const skill of wiki) {
      if (!templatePath(skill.type, skill.slug)) {
        failAt(`personal/${file}`, `未知 type ${skill.type}`);
        continue;
      }
      const site = sites[skill.site];
      if (!site) {
        failAt(`personal/${file}`, `未知站点 ${skill.site}`);
        continue;
      }
      const idx = index[skill.site];
      if (idx.empty) {
        console.warn(`[cross-links] skip empty-content skill ${skill.site}:${skill.slug} (${file})`);
        continue;
      }
      if (!idx.slugs.has(skill.slug)) {
        failAt(`personal/${file}`, `技能目标不存在 ${skill.site}:${skill.type}:${skill.slug}`);
      }
      const base = publicMode ? site.public_url : site.local_url || site.public_url;
      if (publicMode && /localhost|127\.0\.0\.1/.test(String(base || ""))) {
        failAt(`personal/${file}`, `生产链接指向回环地址 ${base}`);
      }
    }
  }
}

if (fail > 0) {
  console.error(`[cross-links] failed count=${fail}`);
  process.exit(1);
}
console.log(`[cross-links] passed bridges=${(space.bridges || []).length} public=${publicMode}`);
