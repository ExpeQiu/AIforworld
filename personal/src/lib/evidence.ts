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

export function parseEvidence(raw: unknown, onInvalid?: (detail: string) => void): EvidenceItem[] {
  if (raw == null) return [];
  if (!Array.isArray(raw)) {
    onInvalid?.("evidence 不是数组");
    return [];
  }
  const items: EvidenceItem[] = [];
  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") {
      onInvalid?.(`evidence[${index}] 不是对象`);
      return;
    }
    const title = String((item as { title?: unknown }).title ?? "").trim();
    const href = String((item as { href?: unknown }).href ?? "").trim();
    if (!title || !isSafeHref(href)) {
      onInvalid?.(`evidence[${index}] 标题或地址无效`);
      return;
    }
    items.push({ title, href });
  });
  return items;
}
