import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { logProduct } from "@/lib/log";
import { parseProductPage, type ProductPage } from "@/lib/product-page";
import { resolveSkills, type ResolvedSkill, type WikiSkill } from "@/lib/wiki-links";

export type ProductLine = "sap" | "scrm" | "self";
export type ProductStance = "contributed" | "owned";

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
  resolvedWiki: ResolvedSkill[];
  page: ProductPage | null;
  body: string;
};

export type ProjectRef = {
  title: string;
  slug: string;
  period: string;
  summary: string;
};

export type ProductNode = {
  product: Product;
  projects: ProjectRef[];
  related: Product[];
};

const CONTENT_ROOT = path.join(process.cwd(), "content");

function readMd(filePath: string) {
  return matter(fs.readFileSync(filePath, "utf8"));
}

function listMd(dir: string) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => name.endsWith(".md") && !name.startsWith("._"));
}

function parseStringList(raw: unknown, where: string): string[] {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    logProduct("warn", "field_not_array", { where, got: typeof raw });
    return [];
  }
  return raw.filter((item): item is string => typeof item === "string" && Boolean(item.trim())).map((item) => item.trim());
}

function parseWiki(raw: unknown, where: string): WikiSkill[] {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    logProduct("warn", "wiki_not_array", { where, got: typeof raw });
    return [];
  }
  const out: WikiSkill[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") {
      logProduct("warn", "wiki_item_invalid", { where, index });
      return;
    }
    const row = item as { label?: unknown; site?: unknown; type?: unknown; slug?: unknown };
    const label = String(row.label ?? "").trim();
    const site = String(row.site ?? "").trim() as WikiSkill["site"];
    const type = String(row.type ?? "").trim();
    const slug = String(row.slug ?? "").trim();
    if (!label || !site || !type || !slug) {
      logProduct("warn", "wiki_item_incomplete", { where, index });
      return;
    }
    out.push({ label, site, type, slug });
  });
  return out;
}

function parseLine(raw: unknown, slug: string): ProductLine {
  const value = String(raw ?? "");
  if (value === "sap" || value === "scrm" || value === "self") return value;
  logProduct("warn", "product_line_invalid", { slug, line: value });
  return "self";
}

function parseStance(raw: unknown, slug: string): ProductStance {
  const value = String(raw ?? "");
  if (value === "owned" || value === "contributed") return value;
  logProduct("warn", "product_stance_invalid", { slug, stance: value });
  return "contributed";
}

function listProductsRaw(): Product[] {
  if (!fs.existsSync(CONTENT_ROOT)) {
    logProduct("warn", "products_missing", { dir: CONTENT_ROOT });
    return [];
  }
  const products = listMd(CONTENT_ROOT).map((file) => {
    const { data, content } = readMd(path.join(CONTENT_ROOT, file));
    const slug = String(data.slug ?? file.replace(/\.md$/, ""));
    const wiki = parseWiki(data.wiki, `${slug}.wiki`);
    const line = parseLine(data.line, slug);
    const page = parseProductPage(line, data.page);
    if (!page) logProduct("warn", "product_page_invalid", { slug, line });
    return {
      title: String(data.title ?? ""),
      slug,
      line,
      vendor: String(data.vendor ?? ""),
      period: String(data.period ?? ""),
      role: String(data.role ?? ""),
      stance: parseStance(data.stance, slug),
      audience: String(data.audience ?? ""),
      modules: parseStringList(data.modules, `${slug}.modules`),
      boundary: String(data.boundary ?? "").trim(),
      contribution: String(data.contribution ?? "").trim(),
      relatedSlugs: parseStringList(data.related, `${slug}.related`),
      order: Number(data.order ?? 0),
      summary: String(data.summary ?? ""),
      skillSlugs: parseStringList(data.skills, `${slug}.skills`),
      resolvedWiki: resolveSkills(wiki),
      page,
      body: content.trim(),
    };
  });
  products.sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order;
    return a.title.localeCompare(b.title, "zh");
  });
  logProduct("info", "products_loaded", { count: products.length, dir: CONTENT_ROOT });
  return products;
}

export function listProducts(): Product[] {
  return listProductsRaw();
}

export function listShowcaseProducts() {
  return listProducts()
    .filter((item): item is Product & { page: Extract<NonNullable<Product["page"]>, { kind: "showcase" }> } => item.page?.kind === "showcase")
    .sort((a, b) => a.page.featured - b.page.featured);
}

function resumeProjectsDir() {
  const configured = process.env.RESUME_CONTENT_ROOT;
  if (configured) return path.join(configured.replace(/\/$/, ""), "projects");
  return path.resolve(process.cwd(), "../personal/content/projects");
}

function listLinkedProjects(productSlug: string): ProjectRef[] {
  const dir = resumeProjectsDir();
  if (!fs.existsSync(dir)) {
    logProduct("info", "resume_projects_missing", { dir });
    return [];
  }
  const projects: ProjectRef[] = [];
  for (const file of listMd(dir)) {
    const { data } = readMd(path.join(dir, file));
    const slugs = parseStringList(data.products, `${file}.products`);
    if (!slugs.includes(productSlug)) continue;
    projects.push({
      title: String(data.title ?? file.replace(/\.md$/, "")),
      slug: String(data.slug ?? file.replace(/\.md$/, "")),
      period: String(data.period ?? ""),
      summary: String(data.summary ?? ""),
    });
  }
  logProduct("info", "product_projects_linked", { slug: productSlug, count: projects.length });
  return projects;
}

export function getProductWithLinks(slug: string): ProductNode | null {
  const catalog = listProducts();
  const product = catalog.find((item) => item.slug === slug);
  if (!product) return null;
  const related = product.relatedSlugs
    .map((item) => catalog.find((row) => row.slug === item))
    .filter((row): row is Product => Boolean(row) && row!.slug !== product.slug);
  if (!related.length) {
    related.push(...catalog.filter((item) => item.line === product.line && item.slug !== product.slug));
  }
  return { product, related, projects: listLinkedProjects(slug) };
}
