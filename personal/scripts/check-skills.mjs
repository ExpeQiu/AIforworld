#!/usr/bin/env node
/**
 * 校验项目 frontmatter 中的 skills 能解析为 Wiki URL。
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import matter from "gray-matter";
import yaml from "js-yaml";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SPACE_YML = path.resolve(ROOT, "../architecture/knowledge-space.yml");

const PATH_BY_TYPE = {
  hub: (slug) => `/hub/${slug}`,
  techIP: (slug) => `/techIP/${slug}`,
  concept: (slug) => `/concepts/${slug}/`,
  guide: (slug) => `/guides/${slug}/`,
  product: (slug) => `/products/${slug}/`,
  topic: (slug) => `/topics/${slug}/`,
  asset: (slug) => `/assets/${slug}/`,
  compare: (slug) => `/compare/${slug}/`,
  glossary: (slug) => `/glossary/${slug}/`,
  thread: (slug) => `/threads/${slug}/`,
};

const FALLBACK = {
  aiforworld: { local_url: "http://127.0.0.1:3010", public_url: "https://aiforworld.cn" },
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

const useLocal = process.env.NEXT_PUBLIC_WIKI_LOCAL !== "false";
const sites = loadSites();
const dir = path.join(ROOT, "content/projects");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
let ok = 0;
let fail = 0;

for (const file of files) {
  const { data } = matter(fs.readFileSync(path.join(dir, file), "utf8"));
  const skills = Array.isArray(data.skills) ? data.skills : [];
  for (const skill of skills) {
    const site = sites[skill.site];
    const pathFn = PATH_BY_TYPE[skill.type];
    const base = useLocal ? site?.local_url || site?.public_url : site?.public_url || site?.local_url;
    if (!site || !pathFn || !skill.slug || !base) {
      console.error(`[check-skills] FAIL ${file} ${JSON.stringify(skill)}`);
      fail += 1;
      continue;
    }
    const href = `${String(base).replace(/\/$/, "")}${pathFn(skill.slug)}`;
    console.log(`[check-skills] ok ${skill.label} -> ${href}`);
    ok += 1;
  }
}

if (fail > 0 || ok === 0) {
  console.error(`[check-skills] failed ok=${ok} fail=${fail}`);
  process.exit(1);
}
console.log(`[check-skills] passed count=${ok}`);
