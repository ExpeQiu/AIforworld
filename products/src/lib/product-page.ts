export type DemoLink = { label: string; href?: string; resumePath?: string };

export type GuideCopy = {
  label: string;
  title: string;
  items: { title: string; text: string }[];
  questions: { q: string; a: string }[];
};

export type WritingDemo = {
  kind: "writing";
  manuscriptTitle: string;
  manuscriptNote: string;
  chapters: { name: string; title: string; text: string; detail: string; links?: DemoLink[] }[];
};

export type KnowledgeDemo = {
  kind: "knowledge";
  topics: {
    name: string;
    label: string;
    title: string;
    text: string;
    links?: DemoLink[];
    useReferences?: boolean;
  }[];
};

export type SkillsDemo = {
  kind: "skills";
  tasks: { name: string; code: string; title: string; steps: { title: string; text: string }[]; links?: DemoLink[] }[];
};

export type CockpitDemo = {
  kind: "cockpit";
  questions: { prompt: string; answer: string }[];
  links?: DemoLink[];
};

export type DemoCopy = WritingDemo | KnowledgeDemo | SkillsDemo | CockpitDemo;

export type ShowcasePage = {
  kind: "showcase";
  featured: number;
  mark: string;
  category: string;
  headline: string;
  description: string;
  action: string;
  theme: "writing" | "knowledge" | "skills" | "cockpit";
  note: string;
  principle: string;
  explanation: string;
  badge: string;
  exploreNav: string;
  guide: GuideCopy;
  demo: DemoCopy;
};

export type PracticeStep = {
  title: string;
  owner: string;
  input: string;
  action: string;
  output: string;
  check: string;
};

export type PracticePage = {
  kind: "practice";
  mark: string;
  theme: "crm" | "erp" | "scrm";
  category: string;
  headline: string;
  description: string;
  journey: string;
  context: string;
  steps: PracticeStep[];
};

export type ProductPage = ShowcasePage | PracticePage;

function record(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  return value as Record<string, unknown>;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function rows(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map(record).filter((row): row is Record<string, unknown> => Boolean(row));
}

function parseGuide(value: unknown): GuideCopy | null {
  const raw = record(value);
  if (!raw) return null;
  const items = rows(raw.items)
    .map((row) => ({ title: text(row.title), text: text(row.text) }))
    .filter((row) => row.title && row.text);
  const questions = rows(raw.questions)
    .map((row) => ({ q: text(row.q), a: text(row.a) }))
    .filter((row) => row.q && row.a);
  const guide = { label: text(raw.label), title: text(raw.title), items, questions };
  if (!guide.label || !guide.title || !items.length || !questions.length) return null;
  return guide;
}

function parseLinks(value: unknown): DemoLink[] {
  return rows(value)
    .map((row) => ({
      label: text(row.label),
      href: text(row.href) || undefined,
      resumePath: text(row.resumePath) || undefined,
    }))
    .filter((row) => row.label && (row.href || row.resumePath));
}

function parseDemo(value: unknown): DemoCopy | null {
  const raw = record(value);
  if (!raw) return null;
  const kind = text(raw.kind);
  if (kind === "writing") {
    const chapters = rows(raw.chapters)
      .map((row) => ({
        name: text(row.name),
        title: text(row.title),
        text: text(row.text),
        detail: text(row.detail),
        links: parseLinks(row.links),
      }))
      .filter((row) => row.name && row.title && row.text && row.detail);
    const demo: WritingDemo = {
      kind: "writing",
      manuscriptTitle: text(raw.manuscriptTitle),
      manuscriptNote: text(raw.manuscriptNote),
      chapters,
    };
    if (!demo.manuscriptTitle || !demo.manuscriptNote || !chapters.length) return null;
    return demo;
  }
  if (kind === "knowledge") {
    const topics = rows(raw.topics)
      .map((row) => ({
        name: text(row.name),
        label: text(row.label),
        title: text(row.title),
        text: text(row.text),
        links: parseLinks(row.links),
        useReferences: row.useReferences === true,
      }))
      .filter((row) => row.name && row.label && row.title && row.text);
    if (!topics.length) return null;
    return { kind: "knowledge", topics };
  }
  if (kind === "skills") {
    const tasks = rows(raw.tasks)
      .map((row) => ({
        name: text(row.name),
        code: text(row.code),
        title: text(row.title),
        steps: rows(row.steps)
          .map((step) => ({ title: text(step.title), text: text(step.text) }))
          .filter((step) => step.title && step.text),
        links: parseLinks(row.links),
      }))
      .filter((row) => row.name && row.code && row.title && row.steps.length);
    if (!tasks.length) return null;
    return { kind: "skills", tasks };
  }
  if (kind === "cockpit") {
    const questions = rows(raw.questions)
      .map((row) => ({ prompt: text(row.prompt), answer: text(row.answer) }))
      .filter((row) => row.prompt && row.answer);
    if (!questions.length) return null;
    return { kind: "cockpit", questions, links: parseLinks(raw.links) };
  }
  return null;
}

function parseShowcase(raw: Record<string, unknown>): ShowcasePage | null {
  const theme = text(raw.theme);
  if (theme !== "writing" && theme !== "knowledge" && theme !== "skills" && theme !== "cockpit") return null;
  const guide = parseGuide(raw.guide);
  const demo = parseDemo(raw.demo);
  const page: ShowcasePage = {
    kind: "showcase",
    featured: Number(raw.featured),
    mark: text(raw.mark),
    category: text(raw.category),
    headline: text(raw.headline),
    description: text(raw.description),
    action: text(raw.action),
    theme,
    note: text(raw.note),
    principle: text(raw.principle),
    explanation: text(raw.explanation),
    badge: text(raw.badge),
    exploreNav: text(raw.exploreNav),
    guide: guide || { label: "", title: "", items: [], questions: [] },
    demo: demo || { kind: "writing", manuscriptTitle: "", manuscriptNote: "", chapters: [] },
  };
  if (!guide || !demo) return null;
  if (!Number.isFinite(page.featured) || !page.mark || !page.headline || !page.description) return null;
  return page;
}

function parsePractice(raw: Record<string, unknown>): PracticePage | null {
  const theme = text(raw.theme);
  if (theme !== "crm" && theme !== "erp" && theme !== "scrm") return null;
  const steps = rows(raw.steps)
    .map((row) => ({
      title: text(row.title),
      owner: text(row.owner),
      input: text(row.input),
      action: text(row.action),
      output: text(row.output),
      check: text(row.check),
    }))
    .filter((row) => row.title && row.owner && row.input && row.action && row.output && row.check);
  const page: PracticePage = {
    kind: "practice",
    mark: text(raw.mark),
    theme,
    category: text(raw.category),
    headline: text(raw.headline),
    description: text(raw.description),
    journey: text(raw.journey),
    context: text(raw.context),
    steps,
  };
  if (!page.mark || !page.headline || !page.description || !page.journey || !steps.length) return null;
  return page;
}

export function parseProductPage(line: string, value: unknown): ProductPage | null {
  const raw = record(value);
  if (!raw) return null;
  return line === "self" ? parseShowcase(raw) : parsePractice(raw);
}
