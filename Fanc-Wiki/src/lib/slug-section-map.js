// slug → 页面元信息（section + title）映射
//
// 由 content/ 目录实时扫描生成，不手工维护 —— 这是与 AI-Wiki
// （src/lib/slug-section-map.js 手写常量 + "内容页新增时需同步更新" 警告）
// 的关键差异：新增内容页无需改本文件，构建时自动纳入。
//
// section 取自页面所在目录（concepts/ assets/ guides/ ...），
// 与 src/lib/wiki.ts 的 TYPE_TO_PATH 语义一致：目录名即 section。
//
// title 取自 frontmatter 的 title 字段，用于把 [[slug]] 渲染成可读链接文字。

import fs from 'node:fs';
import path from 'node:path';

const CONTENT_DIR = process.env.CONTENT_DIR
  ? path.resolve(process.env.CONTENT_DIR)
  : path.resolve(process.cwd(), 'content');

function readTitle(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    if (!m) return null;
    const t = m[1].match(/^title:\s*(.+)$/m);
    if (!t) return null;
    let v = t[1].trim();
    if (
      (v.startsWith('"') && v.endsWith('"')) ||
      (v.startsWith("'") && v.endsWith("'"))
    ) {
      v = v.slice(1, -1);
    }
    return v || null;
  } catch {
    return null;
  }
}

function buildSlugIndex(dir) {
  const map = {};
  if (!fs.existsSync(dir)) return map;

  for (const section of fs.readdirSync(dir)) {
    const sectionPath = path.join(dir, section);
    let stat;
    try {
      stat = fs.statSync(sectionPath);
    } catch {
      continue;
    }
    if (!stat.isDirectory()) continue;

    for (const file of fs.readdirSync(sectionPath)) {
      if (!file.endsWith('.md') || file.startsWith('._')) continue;
      const slug = file.slice(0, -3);
      map[slug] = { section, title: readTitle(path.join(sectionPath, file)) };
    }
  }
  return map;
}

export const SLUG_SECTION_MAP = buildSlugIndex(CONTENT_DIR);
