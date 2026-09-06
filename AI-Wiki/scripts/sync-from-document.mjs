#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import {
  transformWikilinks,
  resolveSlug,
  folderForType,
  DIR_TO_DEFAULT_TYPE,
  slugMap,
} from './transform-markdown.mjs';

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
const DOCUMENT_WIKI_ROOT = env.DOCUMENT_WIKI_ROOT;
const CONTENT_DIR = path.join(ROOT, 'content');
const LOG_DIR = path.join(__dirname, 'logs');

const SCAN_DIRS = ['概念', '产品', '对比', '指南', '主题'];
const SKIP_DIRS = new Set(['来源摘要', '人物', '.obsidian']);

if (!DOCUMENT_WIKI_ROOT || !fs.existsSync(DOCUMENT_WIKI_ROOT)) {
  console.error(`[sync] DOCUMENT_WIKI_ROOT 无效: ${DOCUMENT_WIKI_ROOT}`);
  process.exit(1);
}

fs.mkdirSync(LOG_DIR, { recursive: true });
const logFile = path.join(LOG_DIR, `sync-${new Date().toISOString().slice(0, 10)}.log`);

function log(msg) {
  const line = `[${new Date().toISOString()}] ${msg}`;
  console.log(line);
  fs.appendFileSync(logFile, `${line}\n`);
}

function safeMatter(raw) {
  try {
    return matter(raw);
  } catch (e) {
    return null;
  }
}

/** 第一遍：收集 slug 索引（含 type，供 wikilink 生成正确路径） */
function buildSlugIndex() {
  /** @type {Record<string, { slug: string, type: string } | string>} */
  const index = { ...slugMap };

  for (const dir of SCAN_DIRS) {
    const dirPath = path.join(DOCUMENT_WIKI_ROOT, dir);
    if (!fs.existsSync(dirPath)) continue;
    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.md') || file === 'index.md') continue;
      const raw = fs.readFileSync(path.join(dirPath, file), 'utf8');
      const parsed = safeMatter(raw);
      if (!parsed) continue;
      const { data } = parsed;
      const base = file.replace(/\.md$/, '');
      const type = data.type || DIR_TO_DEFAULT_TYPE[dir] || 'concept';
      const slug = resolveSlug(data, base);
      const entry = { slug, type };
      index[base] = entry;
      if (data.title) index[String(data.title)] = entry;
      if (data.slug) index[String(data.slug)] = entry;
    }
  }
  return index;
}

function clearContentDir() {
  if (fs.existsSync(CONTENT_DIR)) {
    fs.rmSync(CONTENT_DIR, { recursive: true });
  }
  for (const folder of ['concepts', 'products', 'compare', 'guides', 'threads', 'topics', 'glossary']) {
    fs.mkdirSync(path.join(CONTENT_DIR, folder), { recursive: true });
  }
}

/** 先收集待写入页，避免 geo_publish 全空时先清空 content/ */
function collectPages(slugIndex) {
  /** @type {Array<{ dir: string, file: string, frontmatter: Record<string, unknown>, body: string, folder: string, slug: string }>} */
  const pages = [];
  let skipped = 0;
  let warnings = 0;

  for (const dir of SCAN_DIRS) {
    const dirPath = path.join(DOCUMENT_WIKI_ROOT, dir);
    if (!fs.existsSync(dirPath)) {
      log(`[skip] 目录不存在: ${dir}`);
      continue;
    }

    for (const file of fs.readdirSync(dirPath)) {
      if (!file.endsWith('.md') || file === 'index.md') continue;
      const srcPath = path.join(dirPath, file);
      const raw = fs.readFileSync(srcPath, 'utf8');
      const parsed = safeMatter(raw);
      if (!parsed) {
        warnings++;
        log(`[warn] ${dir}/${file} frontmatter 解析失败，跳过`);
        continue;
      }
      const { data, content } = parsed;
      const base = file.replace(/\.md$/, '');

      if (data.geo_publish !== true) {
        skipped++;
        log(`[skip] ${dir}/${file} geo_publish!=true`);
        continue;
      }
      if (data.confidence === 'low') {
        skipped++;
        log(`[skip] ${dir}/${file} confidence=low`);
        continue;
      }

      const type = data.type || DIR_TO_DEFAULT_TYPE[dir] || 'concept';
      const slug = resolveSlug(data, base);
      const folder = folderForType(type);
      const body = transformWikilinks(content, slugIndex);

      const frontmatter = {
        title: data.title || base,
        slug,
        type,
        domain: data.domain || 'fundamentals',
        core_takeaway: data.core_takeaway || '',
        last_updated: data.last_updated || data.updated || new Date().toISOString().slice(0, 10),
        geo_publish: true,
        schema_type: data.schema_type || (type === 'compare' || type === 'guide' ? 'FAQPage' : 'TechArticle'),
        ...(data.related ? { related: data.related } : {}),
        ...(data.tags ? { tags: data.tags } : {}),
        ...(data.applicable_series ? { applicable_series: data.applicable_series } : {}),
        ...(data.confidence ? { confidence: data.confidence } : {}),
        ...(data.sources ? { sources: data.sources } : {}),
      };

      if (!frontmatter.core_takeaway) {
        warnings++;
        log(`[warn] ${dir}/${file} 缺少 core_takeaway`);
      }

      pages.push({ dir, file, frontmatter, body, folder, slug });
    }
  }

  return { pages, skipped, warnings };
}

function sync() {
  const slugIndex = buildSlugIndex();
  const { pages, skipped, warnings } = collectPages(slugIndex);

  if (pages.length === 0) {
    log(`[abort] 可同步页为 0（跳过 ${skipped}），保留现有 content/，未执行清空`);
    process.exitCode = 1;
    return { synced: 0, skipped, warnings };
  }

  clearContentDir();
  for (const page of pages) {
    const out = matter.stringify(page.body, page.frontmatter);
    const outPath = path.join(CONTENT_DIR, page.folder, `${page.slug}.md`);
    fs.writeFileSync(outPath, out, 'utf8');
    log(`[sync] ${page.dir}/${page.file} -> content/${page.folder}/${page.slug}.md`);
  }

  log(`完成: 同步 ${pages.length} 页, 跳过 ${skipped} 页, 警告 ${warnings} 条`);
  cleanupAppleDoubleFiles(CONTENT_DIR);
  return { synced: pages.length, skipped, warnings };
}

function cleanupAppleDoubleFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) cleanupAppleDoubleFiles(full);
    else if (entry.name.startsWith('._')) fs.unlinkSync(full);
  }
}

sync();
