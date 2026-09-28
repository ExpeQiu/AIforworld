import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { logResume } from "@/lib/log";
import { shouldUseLocalWiki } from "@/lib/wiki-mode";

export type WikiSiteId = "aiforworld" | "ai-wiki" | "autocar-wiki" | "fanc-wiki";

export type WikiSkill = {
  label: string;
  site: WikiSiteId;
  type: string;
  slug: string;
};

export type ResolvedSkill = WikiSkill & {
  href: string;
  siteName: string;
};

const SITE_NAMES: Record<WikiSiteId, string> = {
  aiforworld: "Aiforworld",
  "ai-wiki": "AI Wiki",
  "autocar-wiki": "Autocar Wiki",
  "fanc-wiki": "Fanc Wiki",
};

const PATH_BY_TYPE: Record<string, (slug: string) => string> = {
  hub: (slug) => `/hub/${slug}`,
  techIP: (slug) => `/techIP/${slug}`,
  concept: (slug) => `/concepts/${slug}/`,
  guide: (slug) => `/guides/${slug}/`,
  product: (slug) => `/products/${slug}/`,
  topic: (slug) => `/topics/${slug}/`,
  asset: (slug) => `/assets/${slug}/`,
  compare: (slug) => `/compare/${slug}/`,
  glossary: (slug) => `/glossary/${slug}/`,
  thread: (slug) => `/threads/${slug}/`,
};

const FALLBACK_SITES: Record<WikiSiteId, { local_url: string; public_url: string }> = {
  aiforworld: { local_url: "http://127.0.0.1:3010", public_url: "https://www.aiforworld.cn" },
  "ai-wiki": { local_url: "http://127.0.0.1:4321", public_url: "https://aiwiki.aiforworld.cn" },
  "autocar-wiki": { local_url: "http://127.0.0.1:4322", public_url: "https://autocar.aiforworld.cn" },
  "fanc-wiki": { local_url: "http://127.0.0.1:4323", public_url: "https://fanc.aiforworld.cn" },
};

type SpaceSiteRow = {
  id: string;
  name?: string;
  local_url?: string;
  public_url?: string;
};

function resolveSpacePath() {
  const candidates = [
    path.resolve(process.cwd(), "../architecture/knowledge-space.yml"),
    path.resolve(process.cwd(), "architecture/knowledge-space.yml"),
    path.resolve(process.cwd(), "../../architecture/knowledge-space.yml"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

let cachedBases: Record<string, { local_url?: string; public_url?: string; name?: string }> | null = null;

function loadSiteBases(): Record<string, { local_url?: string; public_url?: string; name?: string }> {
  if (cachedBases) return cachedBases;
  const filePath = resolveSpacePath();
  try {
    if (!fs.existsSync(filePath)) {
      logResume("warn", "wiki_space_missing", { path: filePath });
      cachedBases = FALLBACK_SITES;
      return FALLBACK_SITES;
    }
    const raw = yaml.load(fs.readFileSync(filePath, "utf8")) as { sites?: SpaceSiteRow[] };
    const map: Record<string, { local_url?: string; public_url?: string; name?: string }> = {
      ...FALLBACK_SITES,
    };
    for (const site of raw.sites || []) {
      map[site.id] = {
        local_url: site.local_url,
        public_url: site.public_url,
        name: site.name,
      };
    }
    logResume("info", "wiki_space_loaded", { path: filePath, sites: Object.keys(map).length });
    cachedBases = map;
    return map;
  } catch (err) {
    logResume("error", "wiki_space_parse_failed", { err: String(err) });
    cachedBases = FALLBACK_SITES;
    return FALLBACK_SITES;
  }
}

function siteBase(siteId: WikiSiteId, bases: ReturnType<typeof loadSiteBases>) {
  const row = bases[siteId] || FALLBACK_SITES[siteId];
  const useLocal = shouldUseLocalWiki();
  const url = useLocal ? row.local_url || row.public_url : row.public_url || row.local_url;
  return (url || "").replace(/\/$/, "");
}

export function resolveSkill(skill: WikiSkill, bases = loadSiteBases()): ResolvedSkill | null {
  const pathFn = PATH_BY_TYPE[skill.type];
  const base = siteBase(skill.site, bases);
  if (!pathFn || !base || !skill.slug) {
    logResume("warn", "skill_unresolved", { skill });
    return null;
  }
  return {
    ...skill,
    href: `${base}${pathFn(skill.slug)}`,
    siteName: bases[skill.site]?.name || SITE_NAMES[skill.site],
  };
}

export function resolveSkills(skills: WikiSkill[] | undefined): ResolvedSkill[] {
  if (!skills?.length) return [];
  const bases = loadSiteBases();
  return skills.map((s) => resolveSkill(s, bases)).filter((s): s is ResolvedSkill => Boolean(s));
}
