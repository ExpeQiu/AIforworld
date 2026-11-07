import fs from "fs";
import path from "path";
import type { AgentSafe } from "./types";

export type ManifestParam = {
  type?: string;
  enum?: string[];
  description?: string;
  default?: unknown;
  minimum?: number;
};

export type ManifestCommand = {
  name: string;
  description: string;
  cli_template?: string;
  agent_safe: AgentSafe;
  interactive?: boolean;
  human_required?: boolean;
  local_only?: boolean;
  timeout_sec?: number;
  spawn_hint?: string;
  reason?: string;
  params?: Record<string, ManifestParam>;
  output?: { format?: string };
  exit_codes?: Record<string, string>;
};

export type AgentManifest = {
  name: string;
  version: string;
  cli?: Record<string, unknown>;
  transports?: Record<string, unknown>;
  commands: ManifestCommand[];
};

let cached: AgentManifest | null = null;

export function manifestPath(): string {
  return path.join(process.cwd(), "agent", "manifest.json");
}

export function loadAgentManifest(force = false): AgentManifest {
  if (cached && !force) return cached;
  const raw = fs.readFileSync(manifestPath(), "utf8");
  const parsed = JSON.parse(raw) as AgentManifest;
  if (!parsed?.commands || !Array.isArray(parsed.commands)) {
    throw new Error("agent/manifest.json 缺少 commands");
  }
  cached = parsed;
  return parsed;
}

export function findManifestCommand(name: string): ManifestCommand | undefined {
  return loadAgentManifest().commands.find((c) => c.name === name);
}

export function clearManifestCache() {
  cached = null;
}
