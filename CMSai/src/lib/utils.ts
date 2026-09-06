import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type DocumentStatus = "DRAFT" | "PUBLISHED";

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
  return JSON.stringify(asRecord(value));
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
