#!/usr/bin/env node
/**
 * 校验项目挂接：一人公司技能 slug、产品 slug、Wiki URL。
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SPACE_YML = path.resolve(ROOT, "../architecture/knowledge-space.yml");
const PATHS = JSON.parse(fs.readFileSync(path.resolve(ROOT, "../architecture/content-paths.json"), "utf8"));

function pathFor(type, slug) {
  const tpl = PATHS[type];
  return tpl ? tpl.replace("{slug}", slug) : null;
}

function loadSlugs(dir) {
  if (!fs.existsSync(dir)) return new Set();
  const set = new Set();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
    set.add(String(data.slug ?? file.replace(/\.md$/, "")));
  }
  return set;
}

function loadBoardDomains() {
  const dir = path.join(ROOT, "content/boards");
  const map = new Map();
  if (!fs.existsSync(dir)) return map;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md"))) {
    const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
    const slug = String(data.slug ?? file.replace(/\.md$/, ""));
    const keys = new Set((Array.isArray(data.domains) ? data.domains : []).map((d) => String(d.key ?? "")));
    map.set(slug, keys);
  }
  return map;
}

const FALLBACK = {
  aiforworld: { local_url: "http://127.0.0.1:3010", public_url: "https://www.aiforworld.cn" },
  "ai-wiki": { local_url: "http://127.0.0.1:4321", public_url: "https://aiwiki.aiforworld.cn" },
  "autocar-wiki": { local_url: "http://127.0.0.1:4322", public_url: "https://autocar.aiforworld.cn" },
  "fanc-wiki": { local_url: "http://127.0.0.1:4323", public_url: "https://fanc.aiforworld.cn" },
};

function loadSites() {
  if (!fs.existsSync(SPACE_YML)) return FALLBACK;
  const raw = yaml.load(fs.readFileSync(SPACE_YML, "utf8"));
  const map = {};
  for (const site of raw.sites || []) {
    map[site.id] = { local_url: site.local_url, public_url: site.public_url };
  }
  return { ...FALLBACK, ...map };
}

function shouldUseLocalWiki() {
  if (process.env.NEXT_PUBLIC_WIKI_LOCAL === "true") return true;
  if (process.env.NEXT_PUBLIC_WIKI_LOCAL === "false") return false;
  return process.env.NODE_ENV !== "production";
}

function parseWiki(raw) {
  if (!Array.isArray(raw)) return [];
  if (raw.some((item) => item && typeof item === "object" && item.site)) return raw;
  return [];
}

const useLocal = shouldUseLocalWiki();
const sites = loadSites();
const skillSlugs = loadSlugs(path.join(ROOT, "content/skills"));
const productSlugs = loadSlugs(path.join(ROOT, "content/products"));
const boardDomains = loadBoardDomains();
const dir = path.join(ROOT, "content/projects");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
let ok = 0;
let fail = 0;

function failAt(msg) {
  console.error(`[check-skills] FAIL ${msg}`);
  fail += 1;
}

if (skillSlugs.size < 6) {
  failAt(`一人公司技能不足 count=${skillSlugs.size}`);
}

for (const file of files) {
  const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
  const wiki = (() => {
    const fromWiki = parseWiki(data.wiki);
    if (fromWiki.length) return fromWiki;
    return parseWiki(data.skills);
  })();
  const dims = Array.isArray(data.skills) && parseWiki(data.skills).length === 0 ? data.skills : [];
  const products = Array.isArray(data.products) ? data.products : [];
  const boards = Array.isArray(data.boards) ? data.boards : [];
  const domain = String(data.domain ?? "").trim();

  if (!dims.length) failAt(`${file} 缺少一人公司技能`);
  for (const slug of dims) {
    if (!skillSlugs.has(String(slug))) failAt(`${file} 未知技能 ${slug}`);
    else {
      console.log(`[check-skills] ok skill ${file} -> ${slug}`);
      ok += 1;
    }
  }

  for (const slug of products) {
    if (!productSlugs.has(String(slug))) failAt(`${file} 未知产品 ${slug}`);
    else {
      console.log(`[check-skills] ok product ${file} -> ${slug}`);
      ok += 1;
    }
  }

  if (domain) {
    const matched = boards.some((board) => boardDomains.get(String(board))?.has(domain));
    if (!matched) failAt(`${file} 领域 ${domain} 不在板块 ${boards.join(",")} 中`);
    else {
      console.log(`[check-skills] ok domain ${file} -> ${domain}`);
      ok += 1;
    }
  } else {
    failAt(`${file} 缺少领域 domain`);
  }

  for (const skill of wiki) {
    const site = sites[skill.site];
    const hrefPath = pathFor(skill.type, skill.slug);
    const base = useLocal ? site?.local_url || site?.public_url : site?.public_url || site?.local_url;
    if (!site || !hrefPath || !skill.slug || !base) {
      failAt(`${file} ${JSON.stringify(skill)}`);
      continue;
    }
    const href = `${String(base).replace(/\/$/, "")}${hrefPath}`;
    if (!useLocal && /localhost|127\.0\.0\.1/.test(href)) {
      failAt(`loopback ${file} ${href}`);
      continue;
    }
    console.log(`[check-skills] ok wiki ${skill.label} -> ${href}`);
    ok += 1;
  }
}

const productDir = path.join(ROOT, "content/products");
if (fs.existsSync(productDir)) {
  for (const file of fs.readdirSync(productDir).filter((f) => f.endsWith(".md"))) {
    const { data } = matter(fs.readFileSync(path.join(productDir, file), "utf8"));
    const dims = Array.isArray(data.skills) && !parseWiki(data.skills).length ? data.skills : [];
    for (const slug of dims) {
      if (!skillSlugs.has(String(slug))) failAt(`product/${file} 未知技能 ${slug}`);
      else ok += 1;
    }
    if (!["contributed", "owned"].includes(String(data.stance ?? ""))) {
      failAt(`product/${file} 缺少 stance contributed|owned`);
    } else ok += 1;
    if (!String(data.boundary ?? "").trim()) failAt(`product/${file} 缺少 boundary`);
    else ok += 1;
    if (!String(data.contribution ?? "").trim()) failAt(`product/${file} 缺少 contribution`);
    else ok += 1;
    const modules = Array.isArray(data.modules) ? data.modules : [];
    if (!modules.length) failAt(`product/${file} 缺少 modules`);
    else ok += 1;
    for (const slug of Array.isArray(data.related) ? data.related : []) {
      if (!productSlugs.has(String(slug))) failAt(`product/${file} 未知关联产品 ${slug}`);
      else ok += 1;
    }
  }
}

if (fail > 0 || ok === 0) {
  console.error(`[check-skills] failed ok=${ok} fail=${fail}`);
  process.exit(1);
}
console.log(`[check-skills] passed count=${ok} skills=${skillSlugs.size} products=${productSlugs.size}`);
