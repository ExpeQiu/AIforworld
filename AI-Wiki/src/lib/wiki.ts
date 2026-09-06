export const TOPIC_DOMAINS: Record<string, string> = {
  'ai-fundamentals': 'fundamentals',
  'ai-products': 'products',
  'ai-enterprise': 'enterprise',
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
  fundamentals: 'AI 基础概念',
  products: 'AI 产品洞察',
  enterprise: 'AI 企业中应用',
};

export const DOMAIN_COLORS: Record<string, string> = {
  fundamentals: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  products: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  enterprise: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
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
