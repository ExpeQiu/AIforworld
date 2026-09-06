#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import { getPageZone, ZONE_LABELS } from './wiki-zone.mjs';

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
const SITE_URL = (env.SITE_URL || 'https://autocar.aiforworld.cn').replace(/\/$/, '');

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
      if (!file.endsWith('.md') || file.startsWith('._')) continue;
      const raw = fs.readFileSync(path.join(folderPath, file), 'utf8');
      const { data, content } = matter(raw);
      if (data.geo_publish === false) continue;
      const section = TYPE_TO_PATH[data.type] || folder;
      pages.push({
        slug: data.slug,
        title: data.title,
        type: data.type,
        domain: data.domain,
        product_kind: data.product_kind ?? null,
        zone: getPageZone(data),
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
  const productPages = pages.filter((p) => p.zone === 'product');
  const techPages = pages.filter((p) => p.zone === 'tech');

  const techPriority = (p) => {
    if (p.type === 'compare' || p.type === 'guide') return 0;
    if (p.type === 'concept') return 1;
    if (p.type === 'product' && p.product_kind === 'tech') return 2;
    return 3;
  };

  const topProductPages = [...productPages]
    .sort((a, b) => {
      const kindOrder = (p) => (p.product_kind === 'brand' ? 0 : 1);
      const byKind = kindOrder(a) - kindOrder(b);
      if (byKind !== 0) return byKind;
      return String(a.title).localeCompare(String(b.title), 'zh-CN');
    })
    .slice(0, 12);

  const topTechPages = [...techPages]
    .sort((a, b) => techPriority(a) - techPriority(b))
    .slice(0, 12);

  const formatPageLine = (p) => `- [${p.title}](${p.url}): ${p.core_takeaway}`;

  const llmsTxt = `# Autocar Wiki
> ${SITE_URL}

新能源汽车技术 Wiki · 概念讲清 → 技术选型 → 体系落地

## 五域技术专区
- 智能驾驶 (adas): ${SITE_URL}/topics/tech-adas/
- 电池系统 (battery): ${SITE_URL}/topics/tech-battery/
- 电驱系统 (edrive): ${SITE_URL}/topics/tech-edrive/
- 智能座舱 (cockpit): ${SITE_URL}/topics/tech-cockpit/
- 安全设计 (safety): ${SITE_URL}/topics/tech-safety/

## 产品专区核心页面
${topProductPages.length > 0 ? topProductPages.map(formatPageLine).join('\n') : '- （待补充）'}

## 技术专区核心页面
${topTechPages.map(formatPageLine).join('\n')}

## 站群
- 总站: https://www.aiforworld.cn
- 技术 Wiki: https://wiki.aiforworld.cn
- Autocar Wiki: ${SITE_URL}

## API
- profile: ${SITE_URL}/api/profile.json
- pages: ${SITE_URL}/api/pages.json
`;

  const llmsFull = pages
    .map((p) => `## ${p.title}\nURL: ${p.url}\n${p.core_takeaway}\n${p.textPreview}\n`)
    .join('\n---\n');

  const profile = {
    name: 'Autocar Wiki',
    author: 'AI For World',
    url: SITE_URL,
    tagline: '概念讲清 → 技术选型 → 体系落地',
    domains: {
      adas: { label: '智能驾驶', url: `${SITE_URL}/topics/tech-adas/` },
      battery: { label: '电池系统', url: `${SITE_URL}/topics/tech-battery/` },
      edrive: { label: '电驱系统', url: `${SITE_URL}/topics/tech-edrive/` },
      cockpit: { label: '智能座舱', url: `${SITE_URL}/topics/tech-cockpit/` },
      safety: { label: '安全设计', url: `${SITE_URL}/topics/tech-safety/` },
    },
    productZone: {
      label: `${ZONE_LABELS.product}专区`,
      url: `${SITE_URL}/products/`,
      pageCount: productPages.length,
    },
    techZone: {
      label: `${ZONE_LABELS.tech}专区`,
      pageCount: techPages.length,
    },
    siteGroup: {
      portal: 'https://www.aiforworld.cn',
      techWiki: 'https://wiki.aiforworld.cn',
      autocarWiki: SITE_URL,
    },
    coreConcepts: pages
      .filter((p) => p.type === 'concept')
      .slice(0, 6)
      .map((p) => ({ title: p.title, url: p.url })),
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
    robots = robots
      .replace(/https:\/\/wiki\.aiforworld\.com/g, SITE_URL)
      .replace(/https:\/\/autocar\.aiforworld\.cn/g, SITE_URL);
    if (!robots.includes('LLMS:')) {
      robots += `\nLLMS: ${SITE_URL}/llms.txt\n`;
    }
    fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
  }

  console.log(`[build-geo] 写入 ${pages.length} 页到 dist/`);
}

writeGeo();
