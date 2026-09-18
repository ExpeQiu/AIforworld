#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = process.env.CONTENT_DIR || path.join(ROOT, 'content');

const TYPE_TO_PATH = {
  concept: 'concepts',
  product: 'products',
  compare: 'compare',
  guide: 'guides',
  thread: 'threads',
  topic: 'topics',
  glossary: 'glossary',
};

const VALID_PRODUCT_KINDS = ['brand', 'model', 'tech'];

/** 侧边栏/路由仅识别这些域入口；其他主题文须用 concept/guide 等 */
const TOPIC_HUB_SLUGS = new Set([
  'tech-adas',
  'tech-battery',
  'tech-edrive',
  'tech-cockpit',
  'tech-safety',
]);

const REQUIRED = ['title', 'slug', 'type', 'domain', 'core_takeaway', 'last_updated'];

let errors = 0;
let warnings = 0;

function err(msg) {
  console.error(`[lint:ERROR] ${msg}`);
  errors++;
}

function warn(msg) {
  console.warn(`[lint:WARN] ${msg}`);
  warnings++;
}

function countFaqs(body) {
  const section = body.match(/##\s*FAQ[\s\S]*$/i);
  if (!section) return 0;
  return (section[0].match(/^###\s+/gm) || []).length;
}

function countTables(body) {
  return (body.match(/\|.*\|/g) || []).length >= 2 ? 1 : 0;
}

function countLinks(body) {
  return (body.match(/\[([^\]]+)\]\(([^)]+)\)/g) || []).length;
}

if (!fs.existsSync(CONTENT_DIR)) {
  console.error('[lint] content/ 不存在，请在仓库中准备 Markdown 内容');
  process.exit(1);
}

/** @type {Set<string>} */
const allSlugs = new Set();

for (const folder of fs.readdirSync(CONTENT_DIR)) {
  const folderPath = path.join(CONTENT_DIR, folder);
  if (!fs.statSync(folderPath).isDirectory()) continue;
    for (const file of fs.readdirSync(folderPath)) {
      if (!file.endsWith('.md') || file.startsWith('._')) continue;
    const raw = fs.readFileSync(path.join(folderPath, file), 'utf8');
    const { data } = matter(raw);
    allSlugs.add(data.slug);
  }
}

for (const folder of fs.readdirSync(CONTENT_DIR)) {
  const folderPath = path.join(CONTENT_DIR, folder);
  if (!fs.statSync(folderPath).isDirectory()) continue;

    for (const file of fs.readdirSync(folderPath)) {
      if (!file.endsWith('.md') || file.startsWith('._')) continue;
    const filePath = path.join(folderPath, file);
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(raw);
    const id = `${folder}/${file}`;

    for (const key of REQUIRED) {
      if (!data[key]) err(`${id} 缺少必填字段: ${key}`);
    }

    if (data.type === 'product') {
      if (!data.product_kind) {
        err(`${id} type=product 缺少 product_kind（brand | model | tech）`);
      } else if (!VALID_PRODUCT_KINDS.includes(data.product_kind)) {
        err(`${id} product_kind 无效: ${data.product_kind}`);
      }
      if (data.product_kind === 'model' && !data.brand_slug) {
        warn(`${id} model 建议填写 brand_slug`);
      }
    } else if (data.product_kind) {
      warn(`${id} type=${data.type} 不应设置 product_kind`);
    }

    if (data.type === 'compare' || data.type === 'guide') {
      if (countFaqs(content) < 3) warn(`${id} FAQ 少于 3 条`);
      if (countTables(content) < 1) warn(`${id} 缺少对比/参数表格`);
    }

    if (countLinks(content) < 1 && (!data.related || data.related.length < 1)) {
      warn(`${id} 内链不足（正文链接或 related 字段）`);
    }

    if (data.related) {
      for (const rel of data.related) {
        if (!allSlugs.has(rel)) warn(`${id} related 引用未知 slug: ${rel}`);
      }
    }

    const expectedFolder = TYPE_TO_PATH[data.type];
    if (expectedFolder && expectedFolder !== folder) {
      warn(`${id} type=${data.type} 应在 content/${expectedFolder}/`);
    }

    if (data.type === 'topic' && !TOPIC_HUB_SLUGS.has(data.slug)) {
      err(
        `${id} type=topic 仅允许域入口: ${[...TOPIC_HUB_SLUGS].join(', ')}；非域主题请改用 concept/guide`,
      );
    }
  }
}

console.log(`[lint] 完成: ${errors} 错误, ${warnings} 警告`);
process.exit(errors > 0 ? 1 : 0);
