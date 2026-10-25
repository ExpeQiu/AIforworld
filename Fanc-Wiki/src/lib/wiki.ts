import type { CollectionEntry } from 'astro:content';

type WikiEntry = CollectionEntry<'wiki'>;

export function isAssetPage(data: WikiEntry['data']): boolean {
  return data.type === 'asset';
}

export function filterResearchDomainPages(pages: WikiEntry[], domain: string): WikiEntry[] {
  return pages.filter((p) => p.data.domain === domain && p.data.type !== 'asset' && p.data.type !== 'topic');
}

export function filterAssetPages(pages: WikiEntry[]): WikiEntry[] {
  return pages.filter((p) => p.data.type === 'asset');
}

export function filterAssetDomainPages(pages: WikiEntry[], domain: string): WikiEntry[] {
  return pages.filter((p) => p.data.type === 'asset' && p.data.domain === domain);
}

export type PageZone = 'asset' | 'research';

export const ZONE_LABELS: Record<PageZone, string> = {
  asset: '资产',
  research: '研究',
};

export function getPageZone(data: WikiEntry['data']): PageZone {
  return isAssetPage(data) ? 'asset' : 'research';
}

export function getPageZoneLabel(data: WikiEntry['data']): string {
  return ZONE_LABELS[getPageZone(data)];
}

export const TOPIC_DOMAINS: Record<string, string> = {
  'macro-growth': 'growth',
  'macro-inflation': 'inflation',
  'macro-policy': 'policy',
  'macro-credit': 'credit',
  'macro-allocation': 'allocation',
};

export const TYPE_TO_PATH: Record<string, string> = {
  topic: 'topics',
  concept: 'concepts',
  asset: 'assets',
  compare: 'compare',
  guide: 'guides',
  thread: 'threads',
  glossary: 'glossary',
};

export const DOMAIN_LABELS: Record<string, string> = {
  growth: '经济增长与周期',
  inflation: '通胀与商品',
  policy: '货币与财政政策',
  credit: '利率、信用与流动性',
  allocation: '估值与资产配置',
  industry: '产业发展',
  company: '明星企业',
};

export const DOMAIN_COLORS: Record<string, string> = {
  growth: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  inflation: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  policy: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  credit: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  allocation: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  industry: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200',
  company: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200',
};

export const TYPE_LABELS: Record<string, string> = {
  topic: 'Topics',
  concept: 'Concepts',
  asset: 'Assets',
  compare: 'Compare',
  guide: 'Guides',
  thread: 'Threads',
  glossary: 'Glossary',
};

export const ASSET_KIND_LABELS: Record<string, string> = {
  asset_class: '大类资产',
  index: '关键指数',
  strategy: '策略',
  stock: '个股',
  etf: 'ETF',
  fund: '基金',
};

export const SECTION_CONFIG: Record<string, { type: string; title: string }> = {
  concepts: { type: 'concept', title: TYPE_LABELS.concept },
  assets: { type: 'asset', title: TYPE_LABELS.asset },
  guides: { type: 'guide', title: TYPE_LABELS.guide },
  compare: { type: 'compare', title: TYPE_LABELS.compare },
  glossary: { type: 'glossary', title: TYPE_LABELS.glossary },
  threads: { type: 'thread', title: TYPE_LABELS.thread },
};

export function pageUrl(type: string, slug: string): string {
  const section = TYPE_TO_PATH[type] ?? type;
  return `/${section}/${slug}/`;
}

export function stripMarkdown(text: string, max = 200): string {
  return text
    .replace(/[#>*`\[\]()!|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

export function inlineMarkdownToHtml(text: string): string {
  const escapeHtml = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const escaped = escapeHtml(text);
  return escaped.replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    (_m, label: string, href: string) =>
      `<a href="${href}" class="text-blue-600 underline-offset-2 hover:underline dark:text-blue-400">${label}</a>`,
  );
}

export function stripInlineMarkdown(text: string): string {
  return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1');
}

export function parseFaqs(body: string): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [];
  const faqSection = body.match(/##\s*FAQ[\s\S]*$/i);
  if (!faqSection) return faqs;

  const lines = faqSection[0].split('\n');
  let currentQ = '';
  let currentA = '';

  for (const line of lines) {
    const qMatch = line.match(/^###\s+(.+)/);
    if (qMatch) {
      if (currentQ) faqs.push({ question: currentQ, answer: currentA.trim() });
      currentQ = qMatch[1].trim();
      currentA = '';
      continue;
    }
    if (currentQ && line.trim() && !/^##/.test(line)) {
      currentA += `${line.trim()} `;
    }
  }
  if (currentQ) faqs.push({ question: currentQ, answer: currentA.trim() });
  return faqs;
}
