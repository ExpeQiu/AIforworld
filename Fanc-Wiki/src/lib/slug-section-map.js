// slug -> section 映射
//
// 动态扫描 content/ 目录生成：新增内容页无需手工维护映射表。
// 构建时由 astro.config.mjs 注入 rehype 插件，用于解析 [[slug]] 双向链接。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const NL = String.fromCharCode(10);

function readSlug(raw) {
  const parts = raw.split('---');
  if (parts.length < 3) return null;
  for (const line of parts[1].split(NL)) {
    const trimmed = line.trim();
    if (!trimmed.startsWith('slug:')) continue;
    let v = trimmed.slice(5).trim();
    const q = v.charAt(0);
    if ((q === "'" || q === String.fromCharCode(34)) && v.charAt(v.length - 1) === q) {
      v = v.slice(1, -1);
    }
    return v;
  }
  return null;
}

function buildMap() {
  const map = {};
  if (!fs.existsSync(CONTENT_DIR)) return map;
  for (const section of fs.readdirSync(CONTENT_DIR)) {
    const dir = path.join(CONTENT_DIR, section);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.md') || file.startsWith('._')) continue;
      const raw = fs.readFileSync(path.join(dir, file), 'utf8');
      const slug = readSlug(raw);
      if (slug) map[slug] = section;
    }
  }
  return map;
}

export const SLUG_SECTION_MAP = buildMap();
