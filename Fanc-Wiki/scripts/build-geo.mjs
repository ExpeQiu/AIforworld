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
const SITE_URL = (env.SITE_URL || 'https://fanc.aiforworld.cn').replace(/\/$/, '');

const TYPE_TO_PATH = {
  topic: 'topics',
  concept: 'concepts',
  asset: 'assets',
  compare: 'compare',
  guide: 'guides',
  thread: 'threads',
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
        asset_kind: data.asset_kind ?? null,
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
  const assetPages = pages.filter((p) => p.zone === 'asset');
  const researchPages = pages.filter((p) => p.zone === 'research');

  const researchPriority = (p) => {
    if (p.type === 'compare' || p.type === 'guide') return 0;
    if (p.type === 'concept') return 1;
    return 3;
  };

  const topAssetPages = [...assetPages]
    .sort((a, b) => {
      const kindOrder = (p) => (p.asset_kind === 'asset_class' ? 0 : p.asset_kind === 'index' ? 1 : 2);
      const byKind = kindOrder(a) - kindOrder(b);
      if (byKind !== 0) return byKind;
      return String(a.title).localeCompare(String(b.title), 'zh-CN');
    })
    .slice(0, 12);

  const topResearchPages = [...researchPages]
    .sort((a, b) => researchPriority(a) - researchPriority(b))
    .slice(0, 12);

  const formatPageLine = (p) => `- [${p.title}](${p.url}): ${p.core_takeaway}`;

  const llmsTxt = `# Fanc Wiki
> ${SITE_URL}

宏观经济与投资 Wiki · 看宏观机制，懂资产定价，建立可复用的投资框架

## 五大研究域
- 经济增长与周期: ${SITE_URL}/topics/macro-growth/
- 通胀与商品: ${SITE_URL}/topics/macro-inflation/
- 货币与财政政策: ${SITE_URL}/topics/macro-policy/
- 利率、信用与流动性: ${SITE_URL}/topics/macro-credit/
- 估值与资产配置: ${SITE_URL}/topics/macro-allocation/

## 资产专区核心页面
${topAssetPages.length > 0 ? topAssetPages.map(formatPageLine).join('\n') : '- （待补充）'}

## 研究专区核心页面
${topResearchPages.length > 0 ? topResearchPages.map(formatPageLine).join('\n') : '- （待补充）'}

## API
- profile: ${SITE_URL}/api/profile.json
- pages: ${SITE_URL}/api/pages.json
`;

  const llmsFull = pages
    .map((p) => `## ${p.title}\nURL: ${p.url}\n${p.core_takeaway}\n${p.textPreview}\n`)
    .join('\n---\n');

  const profile = {
    name: 'Fanc Wiki',
    author: 'Fanc Wiki',
    url: SITE_URL,
    tagline: '看宏观机制，懂资产定价，建立可复用的投资框架',
    domains: {
      growth: { label: '经济增长与周期', url: `${SITE_URL}/topics/macro-growth/` },
      inflation: { label: '通胀与商品', url: `${SITE_URL}/topics/macro-inflation/` },
      policy: { label: '货币与财政政策', url: `${SITE_URL}/topics/macro-policy/` },
      credit: { label: '利率、信用与流动性', url: `${SITE_URL}/topics/macro-credit/` },
      allocation: { label: '估值与资产配置', url: `${SITE_URL}/topics/macro-allocation/` },
    },
    assetZone: {
      label: `${ZONE_LABELS.asset}专区`,
      url: `${SITE_URL}/assets/`,
      pageCount: assetPages.length,
    },
    researchZone: {
      label: `${ZONE_LABELS.research}专区`,
      pageCount: researchPages.length,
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
    robots = robots.replace(/https:\/\/fanc\.aiforworld\.cn/g, SITE_URL);
    if (!robots.includes('LLMS:')) {
      robots += `\nLLMS: ${SITE_URL}/llms.txt\n`;
    }
    fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');
  }

  console.log(`[build-geo] 写入 ${pages.length} 页到 dist/`);
}

writeGeo();
