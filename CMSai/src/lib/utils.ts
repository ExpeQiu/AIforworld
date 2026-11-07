import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type DocumentStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try {
      return asRecord(JSON.parse(value));
    } catch {
      return {};
    }
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

export function toFrontmatterText(value: unknown): string {
  return JSON.stringify(asRecord(normalizeFrontmatter(value)));
}

export function normalizeFrontmatter(value: unknown): unknown {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const year = value.getUTCFullYear();
    const month = String(value.getUTCMonth() + 1).padStart(2, "0");
    const day = String(value.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  if (Array.isArray(value)) return value.map((item) => normalizeFrontmatter(item));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
      out[key] = normalizeFrontmatter(item);
    }
    return out;
  }
  return value;
}

export function csvToList(raw: string): string[] {
  return raw
    .split(/[,，\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function listToCsv(list: unknown): string {
  if (!Array.isArray(list)) return "";
  return list.map((x) => String(x)).join(", ");
}

export function str(value: unknown, fallback = ""): string {
  if (value == null) return fallback;
  return String(value);
}

export function bool(value: unknown, fallback = true): boolean {
  if (typeof value === "boolean") return value;
  if (value === "false" || value === "0") return false;
  if (value === "true" || value === "1") return true;
  return fallback;
}
