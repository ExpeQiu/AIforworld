export const TOPIC_DOMAINS: Record<string, string> = {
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
};

export const DOMAIN_LABELS: Record<string, string> = {
  organization: '组织',
  strategy: '战略',
  talent: '人才',
  company: '企业',
};

export const DOMAIN_COLORS: Record<string, string> = {
  organization: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  strategy: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  talent: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  company: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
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
};

export const SECTION_CONFIG: Record<string, { type: string; title: string }> = {
  concepts: { type: 'concept', title: TYPE_LABELS.concept },
  frameworks: { type: 'framework', title: TYPE_LABELS.framework },
  playbooks: { type: 'playbook', title: TYPE_LABELS.playbook },
  cases: { type: 'case', title: TYPE_LABELS.case },
  people: { type: 'person', title: TYPE_LABELS.person },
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
