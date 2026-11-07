export const MEDIA_KINDS = [
  { id: "cover", label: "封面" },
  { id: "illustration", label: "插画" },
  { id: "brand", label: "品牌" },
  { id: "screenshot", label: "截图" },
  { id: "other", label: "其他" },
] as const;

export type MediaKindId = (typeof MEDIA_KINDS)[number]["id"];

export function mediaKindLabel(kind: string): string {
  return MEDIA_KINDS.find((k) => k.id === kind)?.label || kind || "其他";
}

export function normalizeMediaKind(raw: unknown): MediaKindId {
  const value = String(raw || "").trim();
  return (MEDIA_KINDS.find((k) => k.id === value)?.id ?? "other") as MediaKindId;
}
