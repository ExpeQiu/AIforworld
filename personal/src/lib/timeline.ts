import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { logResume } from "@/lib/log";
import { resolveSkills, type WikiSkill, type ResolvedSkill } from "@/lib/wiki-links";
import { PRODUCT_LINES, type ProductLine, type ProductStance } from "@/lib/labels";
import { uniqueBySlug, uniqueStrings, skillBoards } from "@/lib/skill-matrix";
import { parseEvidence, type EvidenceItem } from "@/lib/evidence";

export { PRODUCT_LINES, lineLabel, stanceLabel, type ProductLine, type ProductStance } from "@/lib/labels";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type Profile = {
  name: string;
  headline: string;
  focus: string;
  body: string;
};

export type Stage = {
  title: string;
  slug: string;
  period_start: string;
  period_end: string;
  org: string;
  role: string;
  order: number;
  body: string;
};

export type BoardDomain = {
  key: string;
  name: string;
};

export type Board = {
  title: string;
  slug: string;
  order: number;
  summary: string;
  domains: BoardDomain[];
  short: string;
  body: string;
};

export type SkillDim = {
  title: string;
  slug: string;
  order: number;
  summary: string;
  body: string;
};

export type Product = {
  title: string;
  slug: string;
  line: ProductLine;
  vendor: string;
  period: string;
  role: string;
  stance: ProductStance;
  audience: string;
  modules: string[];
  boundary: string;
  contribution: string;
  relatedSlugs: string[];
  order: number;
  summary: string;
  skillSlugs: string[];
  wiki: WikiSkill[];
  resolvedWiki: ResolvedSkill[];
  body: string;
};

export type Project = {
  title: string;
  slug: string;
  stage: string;
  period: string;
  highlight: boolean;
  featuredOrder: number | null;
  contributionRole: string;
  deliverables: string[];
  outcome: string;
  evidence: EvidenceItem[];
  updatedAt: string;
  summary: string;
  boards: string[];
  domain: string;
  skillSlugs: string[];
  productSlugs: string[];
  wiki: WikiSkill[];
  resolvedSkills: SkillDim[];
  resolvedProducts: Product[];
  resolvedWiki: ResolvedSkill[];
  body: string;
};

export type StageWithProjects = Stage & {
  projects: Project[];
};

export type BoardWithProjects = Board & {
  projects: Project[];
};

export type SkillRef = {
  slug: string;
  title: string;
};

export type SkillProjectRef = SkillRef & {
  boards: string[];
};

export type SkillNode = {
  key: string;
  skill: SkillDim;
  projects: SkillProjectRef[];
  products: SkillRef[];
  boards: SkillRef[];
};

export type DomainGroup = {
  domain: BoardDomain;
  projects: Project[];
};

function readMd(filePath: string) {
  const raw = fs.readFileSync(filePath, "utf8");
  return matter(raw);
}

function listMd(dir: string) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
}

function parseStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item).trim()).filter(Boolean);
}

function parseDomains(raw: unknown): BoardDomain[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      key: String(item?.key ?? "").trim(),
      name: String(item?.name ?? "").trim(),
    }))
    .filter((d) => d.key && d.name);
}

function parseWiki(raw: unknown): WikiSkill[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      label: String(item.label ?? ""),
      site: item.site as WikiSkill["site"],
      type: String(item.type ?? ""),
      slug: String(item.slug ?? ""),
    }))
    .filter((s) => s.label && s.site && s.type && s.slug);
}

function isWikiList(raw: unknown): boolean {
  return Array.isArray(raw) && raw.some((item) => item && typeof item === "object" && "site" in item);
}

function splitSkillFields(data: Record<string, unknown>): { skillSlugs: string[]; wiki: WikiSkill[] } {
  const wiki = parseWiki(data.wiki);
  if (isWikiList(data.skills) && wiki.length === 0) {
    logResume("warn", "legacy_skills_as_wiki", { slug: String(data.slug ?? "") });
    return { skillSlugs: [], wiki: parseWiki(data.skills) };
  }
  return { skillSlugs: parseStringList(data.skills), wiki };
}

function parseLine(raw: unknown): ProductLine {
  const value = String(raw ?? "self");
  if (value === "sap" || value === "scrm" || value === "self") return value;
  return "self";
}

function parseStance(raw: unknown): ProductStance {
  return String(raw ?? "") === "owned" ? "owned" : "contributed";
}

export function getProfile(): Profile {
  const filePath = path.join(CONTENT_ROOT, "profile.md");
  const { data, content } = readMd(filePath);
  return {
    name: String(data.name ?? "示例履历"),
    headline: String(data.headline ?? ""),
    focus: String(data.focus ?? ""),
    body: content.trim(),
  };
}

export function listStages(): Stage[] {
  const dir = path.join(CONTENT_ROOT, "stages");
  const stages = listMd(dir)
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        period_start: String(data.period_start ?? ""),
        period_end: String(data.period_end ?? ""),
        org: String(data.org ?? ""),
        role: String(data.role ?? ""),
        order: Number(data.order ?? 0),
        body: content.trim(),
      };
    })
    .sort((a, b) => b.order - a.order);
  logResume("info", "stages_loaded", { count: stages.length });
  return stages;
}

export function getStage(slug: string): Stage | null {
  return listStages().find((s) => s.slug === slug) ?? null;
}

export function listBoards(): Board[] {
  const dir = path.join(CONTENT_ROOT, "boards");
  if (!fs.existsSync(dir)) {
    logResume("warn", "boards_missing", { dir });
    return [];
  }
  const boards = listMd(dir)
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        order: Number(data.order ?? 0),
        summary: String(data.summary ?? ""),
        domains: parseDomains(data.domains),
        short: String(data.short ?? data.title ?? ""),
        body: content.trim(),
      };
    })
    .sort((a, b) => a.order - b.order);
  logResume("info", "boards_loaded", { count: boards.length, domains: boards.reduce((n, b) => n + b.domains.length, 0) });
  return boards;
}

export function getBoard(slug: string): Board | null {
  return listBoards().find((b) => b.slug === slug) ?? null;
}

export function listSkills(): SkillDim[] {
  const dir = path.join(CONTENT_ROOT, "skills");
  if (!fs.existsSync(dir)) {
    logResume("warn", "skills_missing", { dir });
    return [];
  }
  const skills = listMd(dir)
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        order: Number(data.order ?? 0),
        summary: String(data.summary ?? ""),
        body: content.trim(),
      };
    })
    .sort((a, b) => a.order - b.order);
  logResume("info", "skills_loaded", { count: skills.length });
  return skills;
}

export function getSkill(slug: string): SkillDim | null {
  return listSkills().find((s) => s.slug === slug) ?? null;
}

function listProductsRaw(): Product[] {
  const dir = path.join(CONTENT_ROOT, "products");
  if (!fs.existsSync(dir)) {
    logResume("warn", "products_missing", { dir });
    return [];
  }
  const products = listMd(dir).map((f) => {
    const { data, content } = readMd(path.join(dir, f));
    const { skillSlugs, wiki } = splitSkillFields(data as Record<string, unknown>);
    return {
      title: String(data.title ?? ""),
      slug: String(data.slug ?? f.replace(/\.md$/, "")),
      line: parseLine(data.line),
      vendor: String(data.vendor ?? ""),
      period: String(data.period ?? ""),
      role: String(data.role ?? ""),
      stance: parseStance(data.stance),
      audience: String(data.audience ?? ""),
      modules: parseStringList(data.modules),
      boundary: String(data.boundary ?? "").trim(),
      contribution: String(data.contribution ?? "").trim(),
      relatedSlugs: parseStringList(data.related),
      order: Number(data.order ?? 0),
      summary: String(data.summary ?? ""),
      skillSlugs,
      wiki,
      resolvedWiki: resolveSkills(wiki),
      body: content.trim(),
    };
  });
  const lineOrder = Object.fromEntries(PRODUCT_LINES.map((l, i) => [l.key, i]));
  products.sort((a, b) => {
    const lineDiff = (lineOrder[a.line] ?? 9) - (lineOrder[b.line] ?? 9);
    if (lineDiff !== 0) return lineDiff;
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, "zh");
  });
  const incomplete = products.filter((p) => !p.boundary || !p.contribution || !p.modules.length);
  logResume("info", "products_loaded", {
    count: products.length,
    incomplete: incomplete.map((p) => p.slug),
  });
  if (incomplete.length) {
    logResume("warn", "product_template_incomplete", { slugs: incomplete.map((p) => p.slug) });
  }
  return products;
}

export function listProducts(): Product[] {
  return listProductsRaw();
}

export function getProduct(slug: string): Product | null {
  return listProducts().find((p) => p.slug === slug) ?? null;
}

export function listProductsByLine(): { line: ProductLine; label: string; products: Product[] }[] {
  const products = listProducts();
  return PRODUCT_LINES.map((line) => ({
    line: line.key,
    label: line.label,
    products: products.filter((p) => p.line === line.key),
  })).filter((group) => group.products.length > 0);
}

function listProjectsRaw(): Omit<Project, "resolvedSkills" | "resolvedProducts">[] {
  const dir = path.join(CONTENT_ROOT, "projects");
  return listMd(dir).map((f) => {
    const { data, content } = readMd(path.join(dir, f));
    const { skillSlugs, wiki } = splitSkillFields(data as Record<string, unknown>);
    return {
      title: String(data.title ?? ""),
      slug: String(data.slug ?? f.replace(/\.md$/, "")),
      stage: String(data.stage ?? ""),
      period: String(data.period ?? ""),
      highlight: Boolean(data.highlight),
      featuredOrder: Number.isFinite(Number(data.featured_order)) ? Number(data.featured_order) : null,
      contributionRole: String(data.role ?? "").trim(),
      deliverables: parseStringList(data.deliverables),
      outcome: String(data.outcome ?? "").trim(),
      evidence: parseEvidence(data.evidence),
      updatedAt: String(data.updated_at ?? "").trim(),
      summary: String(data.summary ?? ""),
      boards: parseStringList(data.boards),
      domain: String(data.domain ?? "").trim(),
      skillSlugs,
      productSlugs: parseStringList(data.products),
      wiki,
      resolvedWiki: resolveSkills(wiki),
      body: content.trim(),
    };
  });
}

export function listProjects(): Project[] {
  const skills = listSkills();
  const skillMap = new Map(skills.map((s) => [s.slug, s]));
  const products = listProductsRaw();
  const productMap = new Map(products.map((p) => [p.slug, p]));
  const projects = listProjectsRaw().map((project) => {
    const resolvedSkills = project.skillSlugs.map((slug) => skillMap.get(slug)).filter((s): s is SkillDim => Boolean(s));
    const resolvedProducts = project.productSlugs
      .map((slug) => productMap.get(slug))
      .filter((p): p is Product => Boolean(p));
    if (resolvedSkills.length !== project.skillSlugs.length) {
      logResume("warn", "project_skill_missing", {
        slug: project.slug,
        missing: project.skillSlugs.filter((s) => !skillMap.has(s)),
      });
    }
    if (resolvedProducts.length !== project.productSlugs.length) {
      logResume("warn", "project_product_missing", {
        slug: project.slug,
        missing: project.productSlugs.filter((s) => !productMap.has(s)),
      });
    }
    return { ...project, resolvedSkills, resolvedProducts };
  });
  logResume("info", "projects_loaded", {
    count: projects.length,
    skills: projects.reduce((n, p) => n + p.resolvedSkills.length, 0),
    products: projects.reduce((n, p) => n + p.resolvedProducts.length, 0),
    wiki: projects.reduce((n, p) => n + p.resolvedWiki.length, 0),
  });
  return projects;
}

export function getProject(slug: string): Project | null {
  return listProjects().find((p) => p.slug === slug) ?? null;
}

export function listFeaturedProjects(limit = 3): Project[] {
  const featured = listProjects()
    .filter((project) => project.highlight)
    .sort((a, b) => {
      const orderA = a.featuredOrder ?? Number.POSITIVE_INFINITY;
      const orderB = b.featuredOrder ?? Number.POSITIVE_INFINITY;
      if (orderA !== orderB) return orderA - orderB;
      if (a.period !== b.period) return b.period.localeCompare(a.period);
      return a.slug.localeCompare(b.slug);
    });
  logResume("info", "featured_projects_selected", {
    count: Math.min(limit, featured.length),
    slugs: featured.slice(0, limit).map((p) => p.slug),
  });
  return featured.slice(0, limit);
}

export function getBoardWithProjects(slug: string): BoardWithProjects | null {
  const board = getBoard(slug);
  if (!board) return null;
  const projects = listProjects().filter((p) => p.boards.includes(slug));
  return { ...board, projects };
}

export function listBoardsWithProjects(): BoardWithProjects[] {
  const projects = listProjects();
  return listBoards().map((board) => ({
    ...board,
    projects: projects.filter((p) => p.boards.includes(board.slug)),
  }));
}

export function boardsForProject(project: Project): Board[] {
  const set = new Set(project.boards);
  return listBoards().filter((b) => set.has(b.slug));
}

export function domainForProject(project: Project, board?: Board | null): BoardDomain | null {
  if (!project.domain) return null;
  const boards = board ? [board] : listBoards().filter((b) => project.boards.includes(b.slug));
  for (const item of boards) {
    const found = item.domains.find((d) => d.key === project.domain);
    if (found) return found;
  }
  return { key: project.domain, name: project.domain };
}

export function groupProjectsByDomain(board: Board, projects: Project[]): DomainGroup[] {
  const groups = board.domains.map((domain) => ({
    domain,
    projects: projects.filter((p) => p.domain === domain.key),
  }));
  const known = new Set(board.domains.map((d) => d.key));
  const rest = projects.filter((p) => !p.domain || !known.has(p.domain));
  if (rest.length) {
    groups.push({ domain: { key: "other", name: "其他" }, projects: rest });
  }
  return groups.filter((g) => g.projects.length);
}

export function getTimeline(): StageWithProjects[] {
  const projects = listProjects();
  return listStages().map((stage) => ({
    ...stage,
    projects: projects.filter((p) => p.stage === stage.slug),
  }));
}

export function formatPeriod(start: string, end: string) {
  if (!end) return `${start} — 至今`;
  return `${start} — ${end}`;
}

export function listSkillNodes(): SkillNode[] {
  const skills = listSkills();
  const projects = listProjects();
  const products = listProducts();
  const boards = listBoards();
  const boardMap = new Map(boards.map((b) => [b.slug, b]));

  const nodes = skills.map((skill) => {
    const linkedProjects = uniqueBySlug(
      projects
        .filter((p) => p.skillSlugs.includes(skill.slug))
        .map((p) => ({ slug: p.slug, title: p.title, boards: uniqueStrings(p.boards) })),
    );
    const linkedProducts = uniqueBySlug(products.filter((p) => p.skillSlugs.includes(skill.slug)));
    const covered = skillBoards({
      slug: skill.slug,
      title: skill.title,
      summary: skill.summary,
      products: [],
      projects: linkedProjects,
    });
    const boardRefs: SkillRef[] = covered
      .map((boardSlug) => boardMap.get(boardSlug))
      .filter((board): board is Board => Boolean(board))
      .map((board) => ({ slug: board.slug, title: board.title }));
    return {
      key: skill.slug,
      skill,
      projects: linkedProjects,
      products: linkedProducts.map((p) => ({ slug: p.slug, title: p.title })),
      boards: boardRefs,
    };
  });

  logResume("info", "skill_atlas_built", {
    skills: nodes.length,
    cross: nodes.filter((n) => n.boards.length > 1).length,
    products: products.length,
    projects: projects.length,
  });
  return nodes;
}

export function getSkillWithLinks(slug: string): SkillNode | null {
  return listSkillNodes().find((n) => n.skill.slug === slug) ?? null;
}

export type ProductNode = {
  product: Product;
  skills: SkillDim[];
  projects: Project[];
  related: Product[];
};

export function getProductWithLinks(slug: string): ProductNode | null {
  const product = getProduct(slug);
  if (!product) return null;
  const skillMap = new Map(listSkills().map((s) => [s.slug, s]));
  const projects = listProjects()
    .filter((p) => p.productSlugs.includes(slug))
    .sort((a, b) => Number(b.highlight) - Number(a.highlight));
  const catalog = listProducts();
  const related = product.relatedSlugs
    .map((item) => catalog.find((row) => row.slug === item))
    .filter((row): row is Product => {
      if (!row) return false;
      return row.slug !== product.slug;
    });
  if (!related.length) {
    related.push(...catalog.filter((p) => p.line === product.line && p.slug !== product.slug));
  }
  logResume("info", "product_page_built", {
    slug,
    projects: projects.length,
    related: related.map((p) => p.slug),
    modules: product.modules.length,
  });
  return {
    product,
    skills: product.skillSlugs.map((s) => skillMap.get(s)).filter((s): s is SkillDim => Boolean(s)),
    projects,
    related,
  };
}
