import type { CollectionEntry } from 'astro:content';

type WikiEntry = CollectionEntry<'wiki'>;

export function isProductZone(data: WikiEntry['data']): boolean {
  return data.product_kind === 'brand' || data.product_kind === 'model';
}

export function isTechProduct(data: WikiEntry['data']): boolean {
  return data.type === 'product' && data.product_kind === 'tech';
}

export function filterTechDomainPages(pages: WikiEntry[], domain: string): WikiEntry[] {
  return pages.filter((p) => p.data.domain === domain && !isProductZone(p.data));
}

export function filterProductZonePages(pages: WikiEntry[]): WikiEntry[] {
  return pages.filter((p) => p.data.type === 'product' && isProductZone(p.data));
}

export type PageZone = 'product' | 'tech';

export const ZONE_LABELS: Record<PageZone, string> = {
  product: '产品',
  tech: '技术',
};

export function getPageZone(data: WikiEntry['data']): PageZone {
  return isProductZone(data) ? 'product' : 'tech';
}

export function getPageZoneLabel(data: WikiEntry['data']): string {
  return ZONE_LABELS[getPageZone(data)];
}

export const TOPIC_DOMAINS: Record<string, string> = {
  'tech-adas': 'adas',
  'tech-battery': 'battery',
  'tech-edrive': 'edrive',
  'tech-cockpit': 'cockpit',
  'tech-safety': 'safety',
};

export const TYPE_TO_PATH: Record<string, string> = {
  concept: 'concepts',
  product: 'products',
  compare: 'compare',
  guide: 'guides',
  thread: 'threads',
  topic: 'topics',
  glossary: 'glossary',
};

export const DOMAIN_LABELS: Record<string, string> = {
  adas: '智能驾驶',
  battery: '电池系统',
  edrive: '电驱系统',
  cockpit: '智能座舱',
  safety: '安全设计',
};

export const DOMAIN_COLORS: Record<string, string> = {
  adas: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  battery: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  edrive: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200',
  cockpit: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  safety: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
};

export const TYPE_LABELS: Record<string, string> = {
  concept: 'Concepts',
  product: 'Products',
  compare: 'Compare',
  guide: 'Guides',
  thread: 'Threads',
  topic: 'Topics',
  glossary: 'Glossary',
};

export const SECTION_CONFIG: Record<string, { type: string; title: string }> = {
  concepts: { type: 'concept', title: TYPE_LABELS.concept },
  products: { type: 'product', title: TYPE_LABELS.product },
  compare: { type: 'compare', title: TYPE_LABELS.compare },
  guides: { type: 'guide', title: TYPE_LABELS.guide },
  threads: { type: 'thread', title: TYPE_LABELS.thread },
  glossary: { type: 'glossary', title: TYPE_LABELS.glossary },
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

/** Markdown 行内链接 → HTML（仅 [text](url)，供 FAQ 展示） */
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

/** Markdown 行内链接 → 纯文本（供 JSON-LD） */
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
    if (currentQ && line.trim() && !line.startsWith('##')) {
      currentA += `${line.trim()} `;
    }
  }
  if (currentQ) faqs.push({ question: currentQ, answer: currentA.trim() });
  return faqs;
}
