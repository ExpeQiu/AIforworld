#!/usr/bin/env node
/**
 * 跨站引用检查：按站点、内容类型、slug 匹配。
 * 目标站没有内容时记为未验证；发布验收（CROSS_LINK_REQUIRE_TARGETS=true）不得把未验证当成通过。
 * 本检查只确认本地文件是否存在，不代表线上 HTTP 可访问。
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

function templateCollection(paths, type) {
  const tpl = paths[type];
  if (typeof tpl !== "string") return null;
  return tpl.split("/").filter(Boolean)[0] ?? null;
}

function typeForCollection(paths, collection) {
  for (const type of Object.keys(paths)) {
    if (templateCollection(paths, type) === collection) return type;
  }
  return collection;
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

function indexSite(root, site, paths) {
  const dir = path.join(root, site.dir, "content");
  const byType = new Map();
  const slugTypes = new Map();
  const domains = new Set((site.domains || site.map_domains || []).map((item) => item.key));
  if (site.collections) for (const collection of site.collections) domains.add(collection);
  const mdFiles = walkMd(dir);
  for (const full of mdFiles) {
    const rel = path.relative(dir, full).replace(/\\/g, "/");
    const collection = rel.includes("/") ? rel.split("/")[0] : "";
    const type = typeForCollection(paths, collection);
    const names = new Set([path.basename(full, ".md")]);
    try {
      const { data } = matter(fs.readFileSync(full, "utf8"));
      if (data.slug) names.add(String(data.slug));
    } catch {
      /* 索引仍使用文件名；正文解析失败不在这里展开 */
    }
    if (!byType.has(type)) byType.set(type, new Set());
    for (const slug of names) {
      byType.get(type).add(slug);
      if (!slugTypes.has(slug)) slugTypes.set(slug, new Set());
      slugTypes.get(slug).add(type);
    }
  }
  return { byType, slugTypes, domains, empty: mdFiles.length === 0 };
}

function wikiEntries(data) {
  if (Array.isArray(data.wiki)) return data.wiki;
  if (Array.isArray(data.skills) && data.skills.some((item) => item && typeof item === "object" && item.site)) {
    return data.skills;
  }
  return [];
}

export function checkCrossLinks(options = {}) {
  const root = options.root || process.env.CROSS_LINK_ROOT || ROOT;
  const ymlPath = options.ymlPath || process.env.KNOWLEDGE_SPACE_PATH || path.join(root, "architecture/knowledge-space.yml");
  const pathsFile = options.pathsFile || path.join(root, "architecture/content-paths.json");
  const paths = JSON.parse(fs.readFileSync(pathsFile, "utf8"));
  const space = yaml.load(fs.readFileSync(ymlPath, "utf8"));
  const sites = Object.fromEntries((space.sites || []).map((site) => [site.id, site]));
  const index = Object.fromEntries((space.sites || []).map((site) => [site.id, indexSite(root, site, paths)]));
  const publicMode =
    options.publicMode ??
    (process.env.CROSS_LINK_PUBLIC === "true" ||
      (process.env.NODE_ENV === "production" && process.env.NEXT_PUBLIC_WIKI_LOCAL !== "true"));
  const requireTargets = options.requireTargets ?? process.env.CROSS_LINK_REQUIRE_TARGETS === "true";

  const errors = [];
  const unverified = [];
  let ok = 0;

  function fail(src, message) {
    errors.push(`${src} ${message}`);
  }

  function markUnverified(src, message) {
    unverified.push(`${src} ${message}`);
  }

  function hasTyped(idx, type, slug) {
    return idx.byType.get(type)?.has(slug) ?? false;
  }

  function resolveArticle(siteId, type, slug, src) {
    const site = sites[siteId];
    if (!site) {
      fail(src, `未知站点 ${siteId}`);
      return;
    }
    if (!paths[type] && type) {
      fail(src, `未知 type ${type}`);
      return;
    }
    const idx = index[siteId];
    if (!idx || idx.empty) {
      markUnverified(src, `未验证 ${siteId}:${type}:${slug} 目标站无本地内容`);
      return;
    }
    if (hasTyped(idx, type, slug)) {
      ok += 1;
    } else if (idx.slugTypes.has(slug)) {
      const found = [...idx.slugTypes.get(slug)].join(",");
      fail(src, `类型不匹配 ${siteId}:${type}:${slug}，实际类型 ${found}`);
    } else {
      fail(src, `文章不存在 ${siteId}:${type}:${slug}`);
    }
    const base = publicMode ? site.public_url : site.local_url || site.public_url;
    if (publicMode && /localhost|127\.0\.0\.1/.test(String(base || ""))) {
      fail(src, `生产链接指向回环地址 ${base}`);
    }
  }

  function resolveRef(siteId, ref, src) {
    const site = sites[siteId];
    if (!site) {
      fail(src, `未知站点 ${siteId}`);
      return;
    }
    const idx = index[siteId];
    if (!idx) {
      fail(src, `未知站点 ${siteId}`);
      return;
    }
    if (!ref.includes("/")) {
      if (idx.domains.has(ref)) {
        ok += 1;
        return;
      }
      if (idx.empty) {
        markUnverified(src, `未验证 ${siteId}:${ref} 目标站无本地内容`);
        return;
      }
      const types = idx.slugTypes.get(ref);
      if (types?.size === 1) {
        ok += 1;
        return;
      }
      if (types && types.size > 1) {
        fail(src, `slug 跨类型歧义 ${siteId}:${ref}（${[...types].join(",")}）`);
        return;
      }
      fail(src, `目标不存在 ${siteId}:${ref}（非主题域也非文章）`);
      return;
    }
    const [collection, slug] = ref.split("/");
    const type = typeForCollection(paths, collection);
    if (idx.empty) {
      markUnverified(src, `未验证 ${siteId}:${type}:${slug} 目标站无本地内容`);
      return;
    }
    if (hasTyped(idx, type, slug)) {
      ok += 1;
      return;
    }
    if (idx.slugTypes.has(slug)) {
      const found = [...idx.slugTypes.get(slug)].join(",");
      fail(src, `类型不匹配 ${siteId}:${ref}，实际类型 ${found}`);
      return;
    }
    fail(src, `文章不存在 ${siteId}:${ref}`);
  }

  for (const bridge of space.bridges || []) {
    resolveRef(bridge.from.site, bridge.from.ref, `bridges/${bridge.id}/from`);
    resolveRef(bridge.to.site, bridge.to.ref, `bridges/${bridge.id}/to`);
  }

  for (const kind of ["projects", "products"]) {
    const dir = path.join(root, "personal/content", kind);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((name) => name.endsWith(".md"))) {
      const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
      for (const skill of wikiEntries(data)) {
        const src = `personal/${kind}/${file}`;
        if (!skill || typeof skill !== "object") {
          fail(src, "wiki 项不是对象");
          continue;
        }
        if (!paths[skill.type]) {
          fail(src, `未知 type ${skill.type}`);
          continue;
        }
        resolveArticle(skill.site, skill.type, skill.slug, src);
      }
    }
  }

  return {
    ok,
    errors,
    unverified,
    publicMode: Boolean(publicMode),
    requireTargets: Boolean(requireTargets),
    bridges: (space.bridges || []).length,
  };
}

function isDirectRun() {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === fileURLToPath(import.meta.url);
}

if (isDirectRun()) {
  const result = checkCrossLinks();
  for (const message of result.errors) console.error(`[cross-links] FAIL ${message}`);
  for (const message of result.unverified) console.warn(`[cross-links] UNVERIFIED ${message}`);
  if (result.requireTargets && result.unverified.length > 0) {
    console.error(`[cross-links] FAIL 发布验收不能把未验证目标当作通过 count=${result.unverified.length}`);
  }
  console.log(
    `[cross-links] offline-only http 抽查未执行 passed=${result.ok} failed=${result.errors.length} unverified=${result.unverified.length} public=${result.publicMode} acceptance=${result.requireTargets ? "publish" : "daily"} bridges=${result.bridges}`,
  );
  if (result.errors.length > 0 || (result.requireTargets && result.unverified.length > 0)) {
    process.exit(1);
  }
}
