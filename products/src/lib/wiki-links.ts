import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { joinWikiHref, loadContentPathTemplates, resolveContentPathsFile } from "@/lib/content-paths";
import { logProduct } from "@/lib/log";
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
  const pathsFile = resolveContentPathsFile();
  if (!pathsFile) {
    logProduct("error", "content_paths_missing", {
      hint: "设置 CONTENT_PATHS_FILE，或在工作目录提供 architecture/content-paths.json",
    });
  } else {
    const templates = loadContentPathTemplates();
    logProduct("info", "content_paths_loaded", { path: pathsFile, types: Object.keys(templates).length });
  }
  const filePath = resolveSpacePath();
  try {
    if (!fs.existsSync(filePath)) {
      logProduct("warn", "wiki_space_missing", { path: filePath });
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
    logProduct("info", "wiki_space_loaded", { path: filePath, sites: Object.keys(map).length });
    cachedBases = map;
    return map;
  } catch (err) {
    logProduct("error", "wiki_space_parse_failed", { err: String(err) });
    cachedBases = FALLBACK_SITES;
    return FALLBACK_SITES;
  }
}

export function resolveSkill(skill: WikiSkill, bases = loadSiteBases()): ResolvedSkill | null {
  const row = bases[skill.site] || FALLBACK_SITES[skill.site];
  const href = joinWikiHref({
    useLocal: shouldUseLocalWiki(),
    localUrl: row?.local_url,
    publicUrl: row?.public_url,
    type: skill.type,
    slug: skill.slug,
    templates: loadContentPathTemplates(),
  });
  if (!href) {
    logProduct("warn", "skill_unresolved", { skill });
    return null;
  }
  return {
    ...skill,
    href,
    siteName: bases[skill.site]?.name || SITE_NAMES[skill.site],
  };
}

export function resolveSkills(skills: WikiSkill[] | undefined): ResolvedSkill[] {
  if (!skills?.length) return [];
  const bases = loadSiteBases();
  return skills.map((s) => resolveSkill(s, bases)).filter((s): s is ResolvedSkill => Boolean(s));
}

/** Aiforworld 门户首页（开发用 local_url，生产用 public_url） */
export function getAiforworldHomeHref(): string {
  const row = loadSiteBases().aiforworld || FALLBACK_SITES.aiforworld;
  const useLocal = shouldUseLocalWiki();
  const raw = (useLocal ? row.local_url : row.public_url) || FALLBACK_SITES.aiforworld.public_url;
  return String(raw).replace(/\/$/, "") || "https://www.aiforworld.cn";
}
