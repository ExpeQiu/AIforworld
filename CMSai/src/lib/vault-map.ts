import fs from "fs";
import path from "path";
import { z } from "zod";
import { TYPE_TO_DIR } from "@/lib/content-path";
import { log } from "@/lib/logger";

const folderSchema = z.object({
  vault: z.string().min(1),
  default_type: z.string().min(1),
  types: z.array(z.string().min(1)).min(1),
});

const siteVaultSchema = z.object({
  vault_rel: z.string().min(1),
  env_keys: z.array(z.string().min(1)).min(1),
  folders: z.array(folderSchema).min(1),
});

const vaultMapSchema = z.object({
  version: z.string().min(1),
  updated: z.string().min(1),
  note: z.string().optional(),
  ignore_dirs: z.array(z.string()).default([]),
  ignore_files: z.array(z.string()).default([]),
  sites: z.record(siteVaultSchema),
});

export type VaultFolder = z.infer<typeof folderSchema>;
export type SiteVaultSpec = z.infer<typeof siteVaultSchema>;
export type VaultMap = z.infer<typeof vaultMapSchema>;

const WIKI_SITE_IDS = ["ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"] as const;

export function resolveVaultMapPath(): string {
  if (process.env.VAULT_MAP_PATH) return process.env.VAULT_MAP_PATH;
  const candidates = [
    path.resolve(process.cwd(), "../architecture/vault-map.json"),
    path.resolve(process.cwd(), "architecture/vault-map.json"),
    path.resolve(process.cwd(), "../../architecture/vault-map.json"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

export function resolveContentPathsFile(): string {
  const candidates = [
    path.resolve(process.cwd(), "../architecture/content-paths.json"),
    path.resolve(process.cwd(), "architecture/content-paths.json"),
    path.resolve(process.cwd(), "../../architecture/content-paths.json"),
  ];
  return candidates.find((p) => fs.existsSync(p)) || candidates[0];
}

export function loadVaultMap(filePath = resolveVaultMapPath()): VaultMap {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Vault 映射表不存在: ${filePath}`);
  }
  const parsed = vaultMapSchema.safeParse(JSON.parse(fs.readFileSync(filePath, "utf8")));
  if (!parsed.success) {
    const detail = parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("；");
    throw new Error(`Vault 映射表无效: ${detail}`);
  }
  const missing = WIKI_SITE_IDS.filter((id) => !parsed.data.sites[id]);
  if (missing.length) {
    throw new Error(`Vault 映射缺少站点: ${missing.join(", ")}`);
  }
  log("info", "vault_map_loaded", {
    version: parsed.data.version,
    sites: Object.keys(parsed.data.sites).length,
    path: filePath,
  });
  return parsed.data;
}

export function getSiteVaultSpec(siteId: string, map = loadVaultMap()): SiteVaultSpec | undefined {
  return map.sites[siteId];
}

export function resolveVaultRoot(siteId: string, explicit?: string, map = loadVaultMap()): string {
  if (explicit) return explicit;
  const spec = map.sites[siteId];
  if (!spec) return "";
  for (const key of spec.env_keys) {
    const value = process.env[key];
    if (value) return value;
  }
  return "";
}

function loadUrlTemplates(): Record<string, string> {
  const filePath = resolveContentPathsFile();
  if (!fs.existsSync(filePath)) return {};
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8")) as Record<string, string>;
  } catch {
    return {};
  }
}

export type VaultFolderBinding = {
  vault: string;
  default_type: string;
  types: string[];
  content: string[];
  urls: string[];
};

export type VaultBinding = {
  siteId: string;
  vault_rel: string;
  env_keys: string[];
  vaultRoot: string;
  rootExists: boolean;
  folders: VaultFolderBinding[];
  ignore_dirs: string[];
  ignore_files: string[];
};

export function describeVaultBinding(siteId: string, map = loadVaultMap()): VaultBinding | null {
  const spec = map.sites[siteId];
  if (!spec) return null;
  const urls = loadUrlTemplates();
  const vaultRoot = resolveVaultRoot(siteId, undefined, map);
  return {
    siteId,
    vault_rel: spec.vault_rel,
    env_keys: spec.env_keys,
    vaultRoot,
    rootExists: Boolean(vaultRoot && fs.existsSync(vaultRoot)),
    folders: spec.folders.map((folder) => ({
      vault: folder.vault,
      default_type: folder.default_type,
      types: folder.types,
      content: [...new Set(folder.types.map((type) => TYPE_TO_DIR[type] || type))],
      urls: folder.types.map((type) => urls[type] || `/${TYPE_TO_DIR[type] || type}/{slug}/`),
    })),
    ignore_dirs: map.ignore_dirs,
    ignore_files: map.ignore_files,
  };
}

export function describeAllVaultBindings(map = loadVaultMap()): VaultBinding[] {
  return Object.keys(map.sites).map((id) => describeVaultBinding(id, map)!);
}
