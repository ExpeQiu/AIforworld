/**
 * personal 本地内容约束。正式 Markdown 只读；失败信息带文件和字段。
 */
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import yaml from "js-yaml";
import { joinWikiHref, loadContentPathTemplates } from "../src/lib/content-paths.mjs";

const LINES = new Set(["sap", "scrm", "self"]);
const STANCES = new Set(["contributed", "owned"]);

function shouldUseLocalWiki(env = process.env) {
  if (env.NEXT_PUBLIC_WIKI_LOCAL === "true") return true;
  if (env.NEXT_PUBLIC_WIKI_LOCAL === "false") return false;
  return env.NODE_ENV !== "production";
}

function isSafeHref(href) {
  const value = String(href ?? "").trim();
  if (!value) return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function listMd(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => name.endsWith(".md"))
    .sort();
}

function readDoc(filePath) {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  return { data: parsed.data ?? {}, body: parsed.content ?? "" };
}

function loadSites(spaceFile) {
  if (!spaceFile || !fs.existsSync(spaceFile)) return {};
  const raw = yaml.load(fs.readFileSync(spaceFile, "utf8"));
  const map = {};
  for (const site of raw?.sites || []) {
    map[site.id] = { local_url: site.local_url, public_url: site.public_url };
  }
  return map;
}

export function checkPersonalContent(contentRoot, options = {}) {
  const errors = [];
  const paths = options.paths ?? loadContentPathTemplates();
  const sites = options.sites ?? loadSites(options.spaceFile);
  const useLocal = options.useLocal ?? shouldUseLocalWiki();
  const minSkills = options.minSkills ?? 6;

  function fail(file, field, message) {
    errors.push({ file, field, message });
  }

  function dateStamp(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) {
      const year = value.getUTCFullYear();
      const month = String(value.getUTCMonth() + 1).padStart(2, "0");
      const day = String(value.getUTCDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
    return null;
  }

  function requirePeriod(file, data) {
    const value = data.period;
    if (typeof value === "number" && Number.isFinite(value)) return String(value);
    if (typeof value === "string" && value.trim()) return value.trim();
    fail(file, "period", "应为年份或非空字符串");
    return "";
  }

  function requireText(file, data, field) {
    const value = data[field];
    if (typeof value !== "string" || !value.trim()) {
      fail(file, field, "应为非空字符串");
      return "";
    }
    return value.trim();
  }

  function requireNumber(file, data, field) {
    if (typeof data[field] !== "number" || !Number.isFinite(data[field])) {
      fail(file, field, "应为数字");
      return null;
    }
    return data[field];
  }

  function readStringList(file, data, field, { required = true, allowEmpty = false } = {}) {
    if (data[field] == null) {
      if (required) fail(file, field, "缺少数组");
      return [];
    }
    if (!Array.isArray(data[field])) {
      fail(file, field, "应为数组");
      return [];
    }
    const out = [];
    data[field].forEach((item, index) => {
      if (typeof item !== "string" || !item.trim()) {
        fail(file, `${field}[${index}]`, "应为非空字符串");
        return;
      }
      out.push(item.trim());
    });
    if (!allowEmpty && out.length === 0) fail(file, field, "不能为空");
    return out;
  }

  function loadFlat(dir, label) {
    const docs = [];
    const bySlug = new Map();
    for (const name of listMd(dir)) {
      const rel = `${label}/${name}`;
      let doc;
      try {
        doc = readDoc(path.join(dir, name));
      } catch (err) {
        fail(rel, "frontmatter", `无法解析：${err instanceof Error ? err.message : String(err)}`);
        continue;
      }
      const slug = doc.data.slug;
      if (typeof slug !== "string" || !slug.trim()) {
        fail(rel, "slug", "应为非空字符串");
      } else if (bySlug.has(slug)) {
        fail(rel, "slug", `与 ${bySlug.get(slug)} 重复`);
        fail(bySlug.get(slug), "slug", `与 ${rel} 重复`);
      } else {
        bySlug.set(slug.trim(), rel);
      }
      docs.push({ rel, ...doc });
    }
    return { docs, slugs: new Set(bySlug.keys()) };
  }

  function loadProducts() {
    const local = path.join(contentRoot, "products");
    if (listMd(local).length) return loadCollection("products");
    const configured = process.env.PRODUCT_CONTENT_ROOT;
    const sibling = path.resolve(contentRoot, "../../products/content");
    const dir = [configured, sibling].find((item) => item && listMd(item).length);
    if (!dir) return { docs: [], slugs: new Set() };
    return loadFlat(dir, "products");
  }

  function loadCollection(kind) {
    const dir = path.join(contentRoot, kind);
    const docs = [];
    const bySlug = new Map();
    for (const name of listMd(dir)) {
      const rel = `${kind}/${name}`;
      let doc;
      try {
        doc = readDoc(path.join(dir, name));
      } catch (err) {
        fail(rel, "frontmatter", `无法解析：${err instanceof Error ? err.message : String(err)}`);
        continue;
      }
      const slug = doc.data.slug;
      if (typeof slug !== "string" || !slug.trim()) {
        fail(rel, "slug", "应为非空字符串");
      } else if (bySlug.has(slug)) {
        fail(rel, "slug", `与 ${bySlug.get(slug)} 重复`);
        fail(bySlug.get(slug), "slug", `与 ${rel} 重复`);
      } else {
        bySlug.set(slug.trim(), rel);
      }
      docs.push({ rel, ...doc });
    }
    return { docs, slugs: new Set(bySlug.keys()) };
  }

  function checkWiki(rel, raw) {
    if (raw == null) return;
    if (!Array.isArray(raw)) {
      fail(rel, "wiki", "应为数组");
      return;
    }
    raw.forEach((item, index) => {
      const field = `wiki[${index}]`;
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        fail(rel, field, "应为对象");
        return;
      }
      for (const key of ["label", "site", "type", "slug"]) {
        if (typeof item[key] !== "string" || !item[key].trim()) {
          fail(rel, `${field}.${key}`, "应为非空字符串");
        }
      }
      if (item.site && !sites[item.site]) fail(rel, `${field}.site`, `未知站点 ${item.site}`);
      if (item.type && !paths[item.type]) fail(rel, `${field}.type`, `未知类型 ${item.type}`);
      if (!item.site || !sites[item.site] || !item.type || !item.slug) return;
      const href = joinWikiHref({
        useLocal,
        localUrl: sites[item.site].local_url,
        publicUrl: sites[item.site].public_url,
        type: item.type,
        slug: item.slug,
        templates: paths,
      });
      if (!href) {
        fail(rel, field, "无法生成链接");
        return;
      }
      if (!useLocal && /localhost|127\.0\.0\.1/.test(href)) {
        fail(rel, field, `生产链接指向回环地址 ${href}`);
      }
    });
  }

  function checkEvidence(rel, raw, required) {
    if (raw == null) {
      if (required) fail(rel, "evidence", "代表案例缺少证据");
      return;
    }
    if (!Array.isArray(raw)) {
      fail(rel, "evidence", "应为数组");
      return;
    }
    if (required && raw.length === 0) fail(rel, "evidence", "代表案例至少一条证据");
    raw.forEach((item, index) => {
      const field = `evidence[${index}]`;
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        fail(rel, field, "应为包含 title 与 href 的对象");
        return;
      }
      if (typeof item.title !== "string" || !item.title.trim()) fail(rel, `${field}.title`, "应为非空字符串");
      if (typeof item.href !== "string" || !isSafeHref(item.href)) {
        fail(rel, `${field}.href`, "仅允许 http、https 或站内路径");
      }
    });
  }

  const profilePath = path.join(contentRoot, "profile.md");
  if (!fs.existsSync(profilePath)) {
    fail("profile.md", "file", "缺少个人简介");
  } else {
    try {
      const profile = readDoc(profilePath);
      for (const field of ["name", "headline", "focus"]) requireText("profile.md", profile.data, field);
    } catch (err) {
      fail("profile.md", "frontmatter", `无法解析：${err instanceof Error ? err.message : String(err)}`);
    }
  }

  const stages = loadCollection("stages");
  for (const doc of stages.docs) {
    requireText(doc.rel, doc.data, "title");
    requireText(doc.rel, doc.data, "period_start");
    if (typeof doc.data.period_end !== "string") fail(doc.rel, "period_end", "应为字符串，进行中可为空");
    requireText(doc.rel, doc.data, "org");
    requireText(doc.rel, doc.data, "role");
    requireNumber(doc.rel, doc.data, "order");
  }

  const boards = loadCollection("boards");
  const boardDomains = new Map();
  for (const doc of boards.docs) {
    requireText(doc.rel, doc.data, "title");
    requireText(doc.rel, doc.data, "summary");
    requireText(doc.rel, doc.data, "short");
    requireNumber(doc.rel, doc.data, "order");
    const domains = doc.data.domains;
    const keys = new Set();
    if (!Array.isArray(domains) || domains.length === 0) {
      fail(doc.rel, "domains", "应为非空数组");
    } else {
      domains.forEach((item, index) => {
        const field = `domains[${index}]`;
        if (!item || typeof item !== "object" || Array.isArray(item)) {
          fail(doc.rel, field, "应为包含 key 与 name 的对象");
          return;
        }
        if (typeof item.key !== "string" || !item.key.trim()) fail(doc.rel, `${field}.key`, "应为非空字符串");
        if (typeof item.name !== "string" || !item.name.trim()) fail(doc.rel, `${field}.name`, "应为非空字符串");
        if (typeof item.key === "string" && item.key.trim()) keys.add(item.key.trim());
      });
    }
    if (typeof doc.data.slug === "string") boardDomains.set(doc.data.slug, keys);
  }

  const skills = loadCollection("skills");
  if (skills.slugs.size < minSkills) {
    fail("skills", "count", `一人公司技能不足 count=${skills.slugs.size}`);
  }
  for (const doc of skills.docs) {
    requireText(doc.rel, doc.data, "title");
    requireText(doc.rel, doc.data, "summary");
    requireNumber(doc.rel, doc.data, "order");
  }

  const products = loadProducts();
  for (const doc of products.docs) {
    const slug = typeof doc.data.slug === "string" ? doc.data.slug : "";
    requireText(doc.rel, doc.data, "title");
    if (!LINES.has(doc.data.line)) fail(doc.rel, "line", "应为 sap、scrm 或 self");
    requireText(doc.rel, doc.data, "vendor");
    requireNumber(doc.rel, doc.data, "order");
    if (!STANCES.has(doc.data.stance)) fail(doc.rel, "stance", "应为 contributed 或 owned");
    requirePeriod(doc.rel, doc.data);
    requireText(doc.rel, doc.data, "role");
    requireText(doc.rel, doc.data, "audience");
    requireText(doc.rel, doc.data, "summary");
    requireText(doc.rel, doc.data, "boundary");
    requireText(doc.rel, doc.data, "contribution");
    readStringList(doc.rel, doc.data, "modules");
    const related = readStringList(doc.rel, doc.data, "related", { allowEmpty: true });
    for (const item of related) {
      if (item === slug) fail(doc.rel, "related", "不能引用自身");
      else if (!products.slugs.has(item)) fail(doc.rel, "related", `未知产品 ${item}`);
    }
    const skillSlugs = readStringList(doc.rel, doc.data, "skills");
    for (const item of skillSlugs) {
      if (!skills.slugs.has(item)) fail(doc.rel, "skills", `未知技能 ${item}`);
    }
    checkWiki(doc.rel, doc.data.wiki);
  }

  const projects = loadCollection("projects");
  for (const doc of projects.docs) {
    requireText(doc.rel, doc.data, "title");
    requirePeriod(doc.rel, doc.data);
    requireText(doc.rel, doc.data, "summary");
    if (typeof doc.data.highlight !== "boolean") fail(doc.rel, "highlight", "应为布尔值");
    if (doc.data.timeline != null && typeof doc.data.timeline !== "boolean") fail(doc.rel, "timeline", "应为布尔值");
    if (doc.data.listed != null && typeof doc.data.listed !== "boolean") fail(doc.rel, "listed", "应为布尔值");
    const stage = requireText(doc.rel, doc.data, "stage");
    if (stage && !stages.slugs.has(stage)) fail(doc.rel, "stage", `未知阶段 ${stage}`);
    const boardSlugs = readStringList(doc.rel, doc.data, "boards");
    for (const item of boardSlugs) {
      if (!boards.slugs.has(item)) fail(doc.rel, "boards", `未知板块 ${item}`);
    }
    const domain = requireText(doc.rel, doc.data, "domain");
    if (domain) {
      const matched = boardSlugs.some((board) => boardDomains.get(board)?.has(domain));
      if (!matched) fail(doc.rel, "domain", `领域 ${domain} 不在板块 ${boardSlugs.join(",") || "（空）"} 中`);
    }
    const skillSlugs = readStringList(doc.rel, doc.data, "skills");
    for (const item of skillSlugs) {
      if (!skills.slugs.has(item)) fail(doc.rel, "skills", `未知技能 ${item}`);
    }
    const productSlugs = readStringList(doc.rel, doc.data, "products", { allowEmpty: true });
    for (const item of productSlugs) {
      if (!products.slugs.has(item)) fail(doc.rel, "products", `未知产品 ${item}`);
    }
    if (doc.data.featured_order != null && (typeof doc.data.featured_order !== "number" || !Number.isFinite(doc.data.featured_order))) {
      fail(doc.rel, "featured_order", "应为数字");
    }
    const featured = doc.data.highlight === true && typeof doc.data.featured_order === "number";
    if (featured) {
      requireText(doc.rel, doc.data, "role");
      readStringList(doc.rel, doc.data, "deliverables");
      requireText(doc.rel, doc.data, "outcome");
      if (!dateStamp(doc.data.updated_at)) fail(doc.rel, "updated_at", "代表案例需要 YYYY-MM-DD");
    } else if (doc.data.updated_at != null && !dateStamp(doc.data.updated_at)) {
      fail(doc.rel, "updated_at", "应为 YYYY-MM-DD");
    }
    checkEvidence(doc.rel, doc.data.evidence, featured);
    checkWiki(doc.rel, doc.data.wiki);
  }

  return { errors, skills: skills.slugs.size, products: products.slugs.size, projects: projects.docs.length };
}
