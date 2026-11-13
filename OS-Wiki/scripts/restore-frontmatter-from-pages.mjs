#!/usr/bin/env node
/**
 * 从 dist.bak 的 pages.json 回填 Document/wiki 的 frontmatter（geo_publish 等）。
 * 正文保留不动；仅重写 YAML。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import slugMap from './slug-map.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return {};
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) {
      let v = m[2].trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      env[m[1].trim()] = v;
    }
  }
  return env;
}

const env = { ...loadEnv(), ...process.env };
const DOC =
  env.DOCUMENT_WIKI_ROOT ||
  '/Users/expeqiu/Library/Mobile Documents/iCloud~md~obsidian/Documents/expe/Document/wiki';

const PAGES_JSON =
  process.argv[2] || path.join(__dirname, 'logs', 'pages-bak-20260728.json');

const DIR_BY_TYPE = {
  concept: '概念',
  glossary: '概念',
  product: '产品',
  compare: '对比',
  guide: '指南',
  thread: '主题',
  topic: '主题',
};

/** 明确不公开 */
const NEVER_PUBLISH = new Set(['第一性思维', '产品思维', '品牌', 'OpenClaw应用', '机器人', '特斯拉自动驾驶', '创业', '投资', '投资组合', '内容创业']);

const LOG_DIR = path.join(__dirname, 'logs');
fs.mkdirSync(LOG_DIR, { recursive: true });
const logFile = path.join(LOG_DIR, `restore-frontmatter-${new Date().toISOString().slice(0, 10)}.log`);

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(logFile, `${line}\n`);
}

/** slug -> 源文件 basename（不含 .md） */
function buildSlugToBase() {
  /** @type {Record<string, string>} */
  const map = {};
  for (const [name, slug] of Object.entries(slugMap)) {
    if (!map[slug]) map[slug] = name;
  }
  // 优先文件名风格（含连字符）而非带空格的别名
  for (const [name, slug] of Object.entries(slugMap)) {
    if (!name.includes(' ') && !name.includes('Agent ')) map[slug] = name;
  }
  return map;
}

function findSourceFile(dir, baseCandidates) {
  for (const base of baseCandidates) {
    const p = path.join(DOC, dir, `${base}.md`);
    if (fs.existsSync(p)) return p;
  }
  // 模糊：目录内按 slug-map 反查
  const dirPath = path.join(DOC, dir);
  if (!fs.existsSync(dirPath)) return null;
  for (const file of fs.readdirSync(dirPath)) {
    if (!file.endsWith('.md') || file === 'index.md') continue;
    const base = file.replace(/\.md$/, '');
    if (baseCandidates.includes(base)) return path.join(dirPath, file);
  }
  return null;
}

function restore() {
  if (!fs.existsSync(DOC)) {
    console.error(`[restore] DOCUMENT_WIKI_ROOT 无效: ${DOC}`);
    process.exit(1);
  }
  if (!fs.existsSync(PAGES_JSON)) {
    console.error(`[restore] pages.json 不存在: ${PAGES_JSON}`);
    process.exit(1);
  }

  const { pages } = JSON.parse(fs.readFileSync(PAGES_JSON, 'utf8'));
  const slugToBase = buildSlugToBase();
  let ok = 0;
  let miss = 0;

  for (const page of pages) {
    const dir = DIR_BY_TYPE[page.type];
    if (!dir) {
      log(`[warn] 未知 type=${page.type} slug=${page.slug}`);
      miss++;
      continue;
    }

    const baseHint = slugToBase[page.slug];
    const candidates = [];
    if (baseHint) candidates.push(baseHint);
    // 常见文件名
    candidates.push(
      page.slug,
      page.slug.replace(/-/g, '_'),
      page.title,
      page.title.replace(/\s+/g, ''),
      page.title.replace(/\s+/g, '-'),
    );

    const srcPath = findSourceFile(dir, [...new Set(candidates.filter(Boolean))]);
    if (!srcPath) {
      log(`[miss] 找不到源文件 type=${page.type} slug=${page.slug} candidates=${candidates.slice(0, 5).join(',')}`);
      miss++;
      continue;
    }

    const base = path.basename(srcPath, '.md');
    if (NEVER_PUBLISH.has(base)) {
      log(`[skip-never] ${base}`);
      continue;
    }

    const raw = fs.readFileSync(srcPath, 'utf8');
    const parsed = matter(raw);
    const existingTitle = parsed.data.title || page.title;

    const frontmatter = {
      title: existingTitle,
      slug: page.slug,
      type: page.type,
      domain: page.domain || 'fundamentals',
      geo_publish: true,
      schema_type:
        ['compare', 'guide', 'framework', 'playbook'].includes(page.type) ? 'FAQPage' : 'Article',
      core_takeaway: page.core_takeaway || parsed.data.core_takeaway || '',
      last_updated: page.last_updated || new Date().toISOString().slice(0, 10),
      ...(page.related?.length ? { related: page.related } : {}),
    };

    const out = matter.stringify(parsed.content.replace(/^\n+/, '\n'), frontmatter);
    fs.writeFileSync(srcPath, out, 'utf8');
    ok++;
    log(`[ok] ${path.relative(DOC, srcPath)} <- ${page.slug}`);
  }

  // 明确标记不公开页
  for (const base of NEVER_PUBLISH) {
    for (const dir of ['概念', '主题', '产品', '对比', '指南']) {
      const p = path.join(DOC, dir, `${base}.md`);
      if (!fs.existsSync(p)) continue;
      const raw = fs.readFileSync(p, 'utf8');
      const parsed = matter(raw);
      if (parsed.data.geo_publish === false) continue;
      const fm = {
        title: parsed.data.title || base,
        geo_publish: false,
        ...(parsed.data.slug ? { slug: parsed.data.slug } : {}),
        ...(parsed.data.type ? { type: parsed.data.type } : {}),
        ...(parsed.data.domain ? { domain: parsed.data.domain } : {}),
      };
      fs.writeFileSync(p, matter.stringify(parsed.content.replace(/^\n+/, '\n'), fm), 'utf8');
      log(`[false] ${dir}/${base}.md`);
    }
  }

  log(`完成: 恢复 ${ok} 页, 未匹配 ${miss} 页`);
  return { ok, miss };
}

restore();
