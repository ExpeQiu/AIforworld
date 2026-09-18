export type EvidenceItem = {
  title: string;
  href: string;
};

export function isSafeHref(href: string): boolean {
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

export function parseEvidence(raw: unknown): EvidenceItem[] {
  if (!Array.isArray(raw)) return [];
  const items: EvidenceItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const title = String((item as { title?: unknown }).title ?? "").trim();
    const href = String((item as { href?: unknown }).href ?? "").trim();
    if (!title || !isSafeHref(href)) continue;
    items.push({ title, href });
  }
  return items;
}
