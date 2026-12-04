export type SiteKind = "portal" | "wiki" | "resume" | "product";

export type SiteId = "aiforworld" | "ai-wiki" | "autocar-wiki" | "fanc-wiki" | "os-wiki" | "resume" | "products";

export type SiteDef = {
  id: SiteId;
  name: string;
  kind: SiteKind;
  envRoot: string;
  contentRel: string;
  verifyCommand: string;
};

export const SITE_DEFS: SiteDef[] = [
  {
    id: "aiforworld",
    name: "Aiforworld 门户",
    kind: "portal",
    envRoot: "SITE_AIFORWORLD_ROOT",
    contentRel: "content",
    verifyCommand: "bash scripts/verify.sh",
  },
  {
    id: "ai-wiki",
    name: "AI Wiki",
    kind: "wiki",
    envRoot: "SITE_AI_WIKI_ROOT",
    contentRel: "content",
    verifyCommand: "bash verify.sh",
  },
  {
    id: "autocar-wiki",
    name: "Autocar Wiki",
    kind: "wiki",
    envRoot: "SITE_AUTOCAR_WIKI_ROOT",
    contentRel: "content",
    verifyCommand: "bash verify.sh",
  },
  {
    id: "fanc-wiki",
    name: "Fanc Wiki",
    kind: "wiki",
    envRoot: "SITE_FANC_WIKI_ROOT",
    contentRel: "content",
    verifyCommand: "bash verify.sh",
  },
  {
    id: "os-wiki",
    name: "OS Wiki",
    kind: "wiki",
    envRoot: "SITE_OS_WIKI_ROOT",
    contentRel: "content",
    verifyCommand: "bash verify.sh",
  },
  {
    id: "resume",
    name: "个人履历",
    kind: "resume",
    envRoot: "SITE_RESUME_ROOT",
    contentRel: "content",
    verifyCommand: "bash scripts/verify.sh",
  },
  {
    id: "products",
    name: "产品",
    kind: "product",
    envRoot: "SITE_PRODUCTS_ROOT",
    contentRel: "content",
    verifyCommand: "bash scripts/verify.sh",
  },
];

export const DEFAULT_SITE_ID: SiteId = "aiforworld";

export function getSiteDef(id: string): SiteDef | undefined {
  return SITE_DEFS.find((s) => s.id === id);
}

export const WIKI_SITE_IDS = SITE_DEFS.filter((s) => s.kind === "wiki").map((s) => s.id);

export function isWikiSiteId(id: string): id is SiteId {
  return WIKI_SITE_IDS.includes(id as SiteId);
}

export function resolveSitePaths(def: SiteDef) {
  const rootPath = process.env[def.envRoot] || "";
  const contentRoot = rootPath ? `${rootPath.replace(/\/$/, "")}/${def.contentRel}` : "";
  return { rootPath, contentRoot, verifyCommand: def.verifyCommand };
}
