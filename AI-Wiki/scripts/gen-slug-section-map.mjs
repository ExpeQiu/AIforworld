#!/usr/bin/env node
/**
 * 生成 src/lib/slug-section-map.js：
 *   - SLUG_SECTION_MAP：content/ 里每个 slug -> 所属栏目目录（供 [[slug]] 内部链接渲染）
 *   - ALIAS_SLUG_MAP：scripts/slug-map.json 里的旧标题别名 -> slug（供 [[旧标题]] 渲染）
 *
 * 用法：node scripts/gen-slug-section-map.mjs
 * 新增 / 改名页面后必须重跑，否则 [[...]] 内部链接会退化成原始文本。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import slugMap from './slug-map.json' with { type: 'json' };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const OUT_FILE = path.join(ROOT, 'src', 'lib', 'slug-section-map.js');

const SECTIONS = ['concepts', 'guides', 'products', 'compare', 'threads', 'topics', 'glossary'];

const slugSection = {};
for (const section of SECTIONS) {
  const dir = path.join(CONTENT_DIR, section);
  if (!fs.existsSync(dir)) continue;
  for (const file of fs.readdirSync(dir).sort()) {
    if (!file.endsWith('.md') || file.startsWith('._')) continue;
    const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
    const slug = data.slug;
    if (!slug) continue;
    slugSection[slug] = section;
  }
}

const aliasSlug = {};
for (const [alias, slug] of Object.entries(slugMap)) {
  if (slugSection[slug] && !aliasSlug[alias]) aliasSlug[alias] = slug;
}

const lines = [];
lines.push('// 本文件由 scripts/gen-slug-section-map.mjs 生成，请勿手工编辑。');
lines.push('// 新增 / 改名内容页后重跑：node scripts/gen-slug-section-map.mjs');
lines.push('');
lines.push('export const SLUG_SECTION_MAP = {');
for (const section of SECTIONS) {
  const slugs = Object.entries(slugSection)
    .filter(([, s]) => s === section)
    .map(([slug]) => slug)
    .sort();
  if (!slugs.length) continue;
  lines.push('  // ' + section);
  for (const slug of slugs) lines.push("  '" + slug + "': '" + section + "',");
}
lines.push('};');
lines.push('');
lines.push('export const ALIAS_SLUG_MAP = {');
for (const alias of Object.keys(aliasSlug).sort()) {
  lines.push("  '" + alias.replace(/'/g, "\\'") + "': '" + aliasSlug[alias] + "',");
}
lines.push('};');
lines.push('');

fs.writeFileSync(OUT_FILE, lines.join('\n'), 'utf8');
console.log(
  '[gen-slug-section-map] slugs=' +
    Object.keys(slugSection).length +
    ' aliases=' +
    Object.keys(aliasSlug).length +
    ' -> ' +
    path.relative(ROOT, OUT_FILE)
);
