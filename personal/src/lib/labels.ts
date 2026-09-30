export const PRODUCT_LINES = [
  { key: "sap", label: "SAP" },
  { key: "scrm", label: "SCRM" },
  { key: "self", label: "自研" },
] as const;

export type ProductLine = (typeof PRODUCT_LINES)[number]["key"];

/** 产品页分组：自研，以及三方产品与解决方案。 */
export const PRODUCT_GROUPS = [
  { key: "self", label: "自研产品", lines: ["self"] },
  { key: "partner", label: "三方+解决方案", lines: ["sap", "scrm"] },
] as const satisfies readonly { key: string; label: string; lines: readonly ProductLine[] }[];

export function lineLabel(line: ProductLine) {
  return PRODUCT_LINES.find((item) => item.key === line)?.label ?? line;
}

export function groupLabel(line: ProductLine) {
  return PRODUCT_GROUPS.find((group) => (group.lines as readonly ProductLine[]).includes(line))?.label ?? line;
}

export type ProductStance = "contributed" | "owned";

export function stanceLabel(stance: ProductStance) {
  return stance === "owned" ? "本人负责" : "过往参与";
}

export const LINE_TONE: Record<ProductLine, { badge: string; bar: string; soft: string }> = {
  sap: {
    badge: "bg-violet-100 text-violet-800",
    bar: "bg-violet-600",
    soft: "bg-violet-50 text-violet-900",
  },
  scrm: {
    badge: "bg-emerald-100 text-emerald-800",
    bar: "bg-emerald-600",
    soft: "bg-emerald-50 text-emerald-900",
  },
  self: {
    badge: "bg-sky-100 text-sky-800",
    bar: "bg-sky-600",
    soft: "bg-sky-50 text-sky-900",
  },
};
