import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import {
  DEFAULT_HUB_SECTIONS,
  DEFAULT_MAP_DOMAINS,
  DEFAULT_PORTAL_SETTINGS,
  type HubSection,
  type PortalSettings,
} from "@/lib/portal-defaults";
import { asRecord } from "@/lib/utils";

const PORTAL_SITE = "aiforworld";

function parseHubSections(raw: unknown): HubSection[] {
  if (!Array.isArray(raw) || raw.length === 0) return DEFAULT_HUB_SECTIONS;
  const byKey = new Map(DEFAULT_HUB_SECTIONS.map((s) => [s.key, s]));
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const key = rec.key === "tech-ip" ? "tech-ip" : rec.key === "hub" ? "hub" : null;
    if (!key) continue;
    const base = byKey.get(key)!;
    byKey.set(key, {
      ...base,
      title: String(rec.title || base.title),
      visible: rec.visible !== false,
      order: Number(rec.order ?? base.order),
    });
  }
  return [...byKey.values()].sort((a, b) => a.order - b.order);
}

export function parseSettingsJson(raw: {
  name: string;
  slogan: string;
  description: string;
  keywords: string;
  heroCtas: string;
  wikiLinks: string;
  hubSections?: string;
}): PortalSettings {
  const keywords = JSON.parse(raw.keywords || "[]");
  const heroCtas = JSON.parse(raw.heroCtas || "[]");
  const wikiLinks = JSON.parse(raw.wikiLinks || "[]");
  let hubRaw: unknown = [];
  try {
    hubRaw = JSON.parse(raw.hubSections || "[]");
  } catch {
    hubRaw = [];
  }
  return {
    name: raw.name,
    slogan: raw.slogan,
    description: raw.description,
    keywords: Array.isArray(keywords) ? keywords.map(String) : DEFAULT_PORTAL_SETTINGS.keywords,
    heroCtas: Array.isArray(heroCtas) ? heroCtas : DEFAULT_PORTAL_SETTINGS.heroCtas,
    wikiLinks: Array.isArray(wikiLinks) ? wikiLinks : DEFAULT_PORTAL_SETTINGS.wikiLinks,
    hubSections: parseHubSections(hubRaw),
  };
}

export async function ensurePortalSettings(siteId = PORTAL_SITE): Promise<PortalSettings> {
  const existing = await prisma.siteSettings.findUnique({ where: { siteId } });
  if (existing) return parseSettingsJson(existing);
  const created = await prisma.siteSettings.create({
    data: {
      siteId,
      name: DEFAULT_PORTAL_SETTINGS.name,
      slogan: DEFAULT_PORTAL_SETTINGS.slogan,
      description: DEFAULT_PORTAL_SETTINGS.description,
      keywords: JSON.stringify(DEFAULT_PORTAL_SETTINGS.keywords),
      heroCtas: JSON.stringify(DEFAULT_PORTAL_SETTINGS.heroCtas),
      wikiLinks: JSON.stringify(DEFAULT_PORTAL_SETTINGS.wikiLinks),
      hubSections: JSON.stringify(DEFAULT_HUB_SECTIONS),
    },
  });
  log("info", "portal_settings_seeded", { siteId });
  return parseSettingsJson(created);
}

export async function ensurePortalMap(siteId = PORTAL_SITE) {
  const count = await prisma.mapDomain.count({ where: { siteId } });
  if (count > 0) {
    return prisma.mapDomain.findMany({
      where: { siteId },
      include: { techniques: { orderBy: { order: "asc" } } },
      orderBy: { order: "asc" },
    });
  }
  for (const domain of DEFAULT_MAP_DOMAINS) {
    await prisma.mapDomain.create({
      data: {
        siteId,
        domainKey: domain.domainKey,
        name: domain.name,
        order: domain.order,
        backgroundImage: domain.backgroundImage,
        techniques: {
          create: domain.techniques.map((t) => ({
            techniqueKey: t.techniqueKey,
            name: t.name,
            description: t.description,
            keyInnovation: t.keyInnovation,
            coverImage: t.coverImage,
            order: t.order,
            parentId: t.parentId,
          })),
        },
      },
    });
  }
  log("info", "portal_map_seeded", { siteId, domains: DEFAULT_MAP_DOMAINS.length });
  return prisma.mapDomain.findMany({
    where: { siteId },
    include: { techniques: { orderBy: { order: "asc" } } },
    orderBy: { order: "asc" },
  });
}

export function serializeMap(
  domains: Awaited<ReturnType<typeof ensurePortalMap>>
) {
  return {
    domains: domains.map((d) => ({
      id: d.domainKey,
      name: d.name,
      order: d.order,
      backgroundImage: d.backgroundImage || undefined,
      techniques: d.techniques.map((t) => ({
        id: t.techniqueKey,
        name: t.name,
        description: t.description,
        keyInnovation: t.keyInnovation || undefined,
        coverImage: t.coverImage || undefined,
        order: t.order,
        parentId: t.parentId,
      })),
    })),
  };
}

export function parseJsonList(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function settingsFromForm(input: Record<string, unknown>): PortalSettings {
  const rec = asRecord(input);
  return {
    name: String(rec.name || DEFAULT_PORTAL_SETTINGS.name),
    slogan: String(rec.slogan || ""),
    description: String(rec.description || ""),
    keywords: parseJsonList(rec.keywords).map(String),
    heroCtas: parseJsonList(rec.heroCtas) as PortalSettings["heroCtas"],
    wikiLinks: parseJsonList(rec.wikiLinks) as PortalSettings["wikiLinks"],
    hubSections: DEFAULT_HUB_SECTIONS,
  };
}
