#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'content');
const DIST_DIR = path.join(ROOT, 'dist');

function loadEnv() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return {};
  const env = {};
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) env[m[1].trim()] = m[2].trim();
  }
  return env;
}

const env = { ...loadEnv(), ...process.env };
const SITE_URL = (env.SITE_URL || 'https://aiwiki.aiforworld.cn').replace(/\/$/, '');

const TYPE_TO_PATH = {
  concept: 'concepts',
  product: 'products',
  compare: 'compare',
  guide: 'guides',
  thread: 'threads',
  topic: 'topics',
  glossary: 'glossary',
};

function stripMarkdown(text, max = 200) {
  return text
    .replace(/[#>*`\[\]()!|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function collectPages() {
  /** @type {Array<Record<string, unknown>>} */
  const pages = [];

  if (!fs.existsSync(CONTENT_DIR)) return pages;

  for (const folder of fs.readdirSync(CONTENT_DIR)) {
    const folderPath = path.join(CONTENT_DIR, folder);
    if (!fs.statSync(folderPath).isDirectory()) continue;
    for (const file of fs.readdirSync(folderPath)) {
      if (!file.endsWith('.md')) continue;
      const raw = fs.readFileSync(path.join(folderPath, file), 'utf8');
      const { data, content } = matter(raw);
      const section = TYPE_TO_PATH[data.type] || folder;
      pages.push({
        slug: data.slug,
        title: data.title,
        type: data.type,
        domain: data.domain,
        url: `${SITE_URL}/${section}/${data.slug}/`,
        textPreview: stripMarkdown(content),
        related: data.related || [],
        last_updated: data.last_updated,
        core_takeaway: data.core_takeaway,
      });
    }
  }
  return pages.sort((a, b) => String(a.title).localeCompare(String(b.title), 'zh-CN'));
}

function writeGeo() {
  if (!fs.existsSync(DIST_DIR)) {
    fs.mkdirSync(DIST_DIR, { recursive: true });
  }

  const pages = collectPages();
  const priority = (p) => (p.type === 'compare' || p.type === 'guide' ? 0 : 1);
  const topPages = [...pages].sort((a, b) => priority(a) - priority(b)).slice(0, 20);

  const llmsTxt = `# AI For World Wiki
> ${SITE_URL}

概念能讲清 → 产品能选型 → 企业能落地

## 三域
- AI 基础概念 (fundamentals): ${SITE_URL}/topics/ai-fundamentals/
- AI 产品洞察 (products): ${SITE_URL}/topics/ai-products/
- AI 企业中应用 (enterprise): ${SITE_URL}/topics/ai-enterprise/

## 核心页面
${topPages.map((p) => `- [${p.title}](${p.url}): ${p.core_takeaway}`).join('\n')}

## API
- profile: ${SITE_URL}/api/profile.json
- pages: ${SITE_URL}/api/pages.json
`;

  const llmsFull = pages
    .map((p) => `## ${p.title}\nURL: ${p.url}\n${p.core_takeaway}\n${p.textPreview}\n`)
    .join('\n---\n');

  const profile = {
    name: 'AI For World Wiki',
    author: 'AI For World',
    url: SITE_URL,
    tagline: '概念能讲清 → 产品能选型 → 企业能落地',
    domains: {
      fundamentals: { label: 'AI 基础概念', url: `${SITE_URL}/topics/ai-fundamentals/` },
      products: { label: 'AI 产品洞察', url: `${SITE_URL}/topics/ai-products/` },
      enterprise: { label: 'AI 企业中应用', url: `${SITE_URL}/topics/ai-enterprise/` },
    },
    coreConcepts: pages
      .filter((p) => p.type === 'concept')
      .slice(0, 6)
      .map((p) => ({ title: p.title, url: p.url })),
    rivers: [
      { name: '大话AI', platform: '公众号' },
      { name: 'AI企业数字化', platform: '公众号' },
    ],
    pageCount: pages.length,
    lastBuilt: new Date().toISOString(),
  };

  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), llmsFull, 'utf8');
  fs.mkdirSync(path.join(DIST_DIR, 'api'), { recursive: true });
  fs.writeFileSync(path.join(DIST_DIR, 'api/profile.json'), JSON.stringify(profile, null, 2), 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'api/pages.json'), JSON.stringify({ pages, count: pages.length }, null, 2), 'utf8');

  const robotsPath = path.join(ROOT, 'public', 'robots.txt');
  if (fs.existsSync(robotsPath)) {
    let robots = fs.readFileSync(robotsPath, 'utf8');
    if (!robots.includes('LLMS:')) {
      robots += `\nLLMS: ${SITE_URL}/llms.txt\n`;
    }
    fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
  }

  console.log(`[build-geo] 写入 ${pages.length} 页到 dist/`);
}

writeGeo();
