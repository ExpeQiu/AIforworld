import fs from "fs";
import path from "path";
import yaml from "js-yaml";
import { z } from "zod";
import { log } from "@/lib/logger";

const refSchema = z.object({
  site: z.string().min(1),
  ref: z.string().min(1),
});

const domainSchema = z.object({
  key: z.string().min(1),
  name: z.string().min(1),
  topic: z.string().optional(),
});

const siteSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  kind: z.enum(["cms", "portal", "wiki", "resume", "product"]),
  dir: z.string().min(1),
  port: z.number().int(),
  public_url: z.string().optional(),
  local_url: z.string().optional(),
  role: z.string().min(1),
  collections: z.array(z.string()).optional(),
  map_domains: z.array(domainSchema).optional(),
  domains: z.array(domainSchema).optional(),
  types: z.array(z.string()).optional(),
  zones: z.array(z.string()).optional(),
  vault_rel: z.string().optional(),
  start: z.string().optional(),
  stop: z.string().optional(),
  verify: z.string().optional(),
});

const layerSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  role: z.string().min(1),
  site_ids: z.array(z.string().min(1)).min(1),
});

const bridgeSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  from: refSchema,
  to: refSchema,
  note: z.string().min(1),
});

export const knowledgeSpaceSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  slogan: z.string().min(1),
  version: z.string().min(1),
  updated: z.string().min(1),
  truth: z.string().min(1),
  layers: z.array(layerSchema).min(1),
  sites: z.array(siteSchema).min(1),
  bridges: z.array(bridgeSchema).default([]),
});

export type KnowledgeSpace = z.infer<typeof knowledgeSpaceSchema>;

const REQUIRED_SITE_IDS = ["cmsai", "aiforworld", "ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki", "resume", "products"] as const;

export function resolveKnowledgeSpacePath(): string {
  if (process.env.KNOWLEDGE_SPACE_PATH) {
    return process.env.KNOWLEDGE_SPACE_PATH;
  }
  const candidates = [
    path.resolve(process.cwd(), "../architecture/knowledge-space.yml"),
    path.resolve(process.cwd(), "architecture/knowledge-space.yml"),
    path.resolve(process.cwd(), "../../architecture/knowledge-space.yml"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

export function loadKnowledgeSpace(filePath = resolveKnowledgeSpacePath()): KnowledgeSpace {
  if (!fs.existsSync(filePath)) {
    throw new Error(`知识空间登记表不存在: ${filePath}`);
  }
  const raw = yaml.load(fs.readFileSync(filePath, "utf8"));
  const parsed = knowledgeSpaceSchema.safeParse(raw);
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("；");
    throw new Error(`知识空间登记表无效: ${detail}`);
  }
  const missing = REQUIRED_SITE_IDS.filter((id) => !parsed.data.sites.some((s) => s.id === id));
  if (missing.length) {
    throw new Error(`知识空间缺少站点: ${missing.join(", ")}`);
  }
  log("info", "knowledge_space_loaded", {
    id: parsed.data.id,
    version: parsed.data.version,
    sites: parsed.data.sites.length,
    bridges: parsed.data.bridges.length,
    path: filePath,
  });
  return parsed.data;
}

export function describeKnowledgeSpace(demo = false) {
  if (demo && !fs.existsSync(resolveKnowledgeSpacePath())) {
    return {
      id: "aiforworldspace",
      name: "AIforworld 知识空间",
      version: "demo",
      sites: REQUIRED_SITE_IDS.map((id) => ({ id })),
      demo: true,
    };
  }
  const space = loadKnowledgeSpace();
  return {
    id: space.id,
    name: space.name,
    slogan: space.slogan,
    version: space.version,
    updated: space.updated,
    truth: space.truth,
    layers: space.layers.map((l) => ({ id: l.id, name: l.name, sites: l.site_ids })),
    sites: space.sites.map((s) => ({
      id: s.id,
      name: s.name,
      kind: s.kind,
      role: s.role,
      domains: (s.domains || s.map_domains || []).map((d) => d.key),
      vault_rel: s.vault_rel,
    })),
    bridges: space.bridges.length,
    space,
  };
}
