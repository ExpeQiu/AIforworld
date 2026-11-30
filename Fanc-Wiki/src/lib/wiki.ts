export const TOPIC_DOMAINS: Record<string, string> = {
  // 财经 topic 入口（2026-11-30）：slug -> domain
  'macro-growth': 'growth',
  'macro-inflation': 'inflation',
  'macro-policy': 'policy',
  'macro-credit': 'credit',
  'macro-allocation': 'allocation',
  // OS 托管入口（OS-Wiki 同步进来的 13 篇）
  organization: 'organization',
  strategy: 'strategy',
  talent: 'talent',
  company: 'company',
};

export const TYPE_TO_PATH: Record<string, string> = {
  concept: 'concepts',
  framework: 'frameworks',
  playbook: 'playbooks',
  case: 'cases',
  person: 'people',
  thread: 'threads',
  topic: 'topics',
  glossary: 'glossary',
  // 财经旧域类型（2026-11-30）
  asset: 'assets',
  guide: 'guides',
  compare: 'compare',
};

export const DOMAIN_LABELS: Record<string, string> = {
  organization: '组织',
  strategy: '战略',
  talent: '人才',
  company: '企业',
  // 财经旧域（2026-11-30）
  growth: '经济增长与周期',
  inflation: '通胀与商品',
  policy: '货币与财政政策',
  credit: '利率、信用与流动性',
  allocation: '估值与资产配置',
  industry: '产业发展',
};

export const DOMAIN_COLORS: Record<string, string> = {
  organization: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  strategy: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  talent: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  company: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  // 财经旧域（2026-11-30）
  growth: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  inflation: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  policy: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  credit: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  allocation: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  industry: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-200',
};

export const TYPE_LABELS: Record<string, string> = {
  concept: '概念',
  framework: '框架',
  playbook: '实操',
  case: '案例',
  person: '人物',
  thread: '研究线索',
  topic: '专题',
  glossary: '术语',
  // 财经旧域（2026-11-30）
  asset: '资产',
  guide: '指南',
  compare: '对比',
};

export const SECTION_CONFIG: Record<string, { type: string; title: string }> = {
  concepts: { type: 'concept', title: TYPE_LABELS.concept },
  frameworks: { type: 'framework', title: TYPE_LABELS.framework },
  playbooks: { type: 'playbook', title: TYPE_LABELS.playbook },
  cases: { type: 'case', title: TYPE_LABELS.case },
  people: { type: 'person', title: TYPE_LABELS.person },
  threads: { type: 'thread', title: TYPE_LABELS.thread },
  glossary: { type: 'glossary', title: TYPE_LABELS.glossary },
  // 财经旧域 section（2026-11-30）
  assets: { type: 'asset', title: TYPE_LABELS.asset },
  guides: { type: 'guide', title: TYPE_LABELS.guide },
  compare: { type: 'compare', title: TYPE_LABELS.compare },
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
