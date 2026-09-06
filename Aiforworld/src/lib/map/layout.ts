import type { MapTechnique } from "@/lib/map/mock-domains";

export type GridCell = {
  technique: MapTechnique;
  colSpan: 1 | 3;
};

export type MapLayout = {
  rows: GridCell[][];
  sidebars: MapTechnique[];
};

const ROW_PATTERN = [3, 1, 1, 1, 3, 1] as const;

export function buildMapLayout(techniques: MapTechnique[]): MapLayout {
  const sorted = [...techniques]
    .filter((t) => !t.parentId)
    .sort((a, b) => a.order - b.order);

  let main = sorted;
  let sidebars: MapTechnique[] = [];
  if (sorted.length >= 12) {
    sidebars = sorted.slice(-2);
    main = sorted.slice(0, -2);
  }

  const rows: GridCell[][] = [];
  let idx = 0;
  let patternIdx = 0;

  while (idx < main.length) {
    const targetSize = ROW_PATTERN[patternIdx % ROW_PATTERN.length];
    const remaining = main.length - idx;

    if (targetSize === 1) {
      rows.push([{ technique: main[idx], colSpan: 3 }]);
      idx += 1;
    } else {
      const count = Math.min(targetSize, remaining);
      const row: GridCell[] = [];
      for (let i = 0; i < count; i += 1) {
        row.push({ technique: main[idx + i], colSpan: 1 });
      }
      rows.push(row);
      idx += count;
    }
    patternIdx += 1;
  }

  return { rows, sidebars };
}

const BORDER_COLORS = [
  "#0ea5e9",
  "#6366f1",
  "#14b8a6",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#22c55e",
  "#64748b",
];

export function getBorderColor(index: number, total: number): string {
  if (total <= 0) return BORDER_COLORS[0];
  return BORDER_COLORS[index % BORDER_COLORS.length];
}
