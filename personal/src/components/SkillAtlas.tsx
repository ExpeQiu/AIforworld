"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SkillChip } from "@/components/SkillChip";
import { BoardChip } from "@/components/BoardChip";
import { cn } from "@/lib/utils";
import type { Board, SkillNode } from "@/lib/timeline";

const SITE_ORDER = ["aiforworld", "ai-wiki", "autocar-wiki", "fanc-wiki"] as const;

const SITE_SHORT: Record<string, string> = {
  aiforworld: "门户",
  "ai-wiki": "AI",
  "autocar-wiki": "汽车百科",
  "fanc-wiki": "宏观",
};

const TYPE_ORDER = ["hub", "techIP", "concept", "guide", "topic", "compare"] as const;

const TYPE_LABEL: Record<string, string> = {
  hub: "枢纽",
  techIP: "技术 IP",
  concept: "概念",
  guide: "指南",
  topic: "专题",
  compare: "对照",
};

const BOARD_SHORT: Record<string, string> = {
  auto: "汽车",
  strategy: "战略",
  "ai-product": "AI产品",
  foresight: "趋势",
};

type Filter = {
  board: string | null;
  site: string | null;
  type: string | null;
  crossOnly: boolean;
};

const EMPTY: Filter = { board: null, site: null, type: null, crossOnly: false };

function cellCount(nodes: SkillNode[], board: string, site: string) {
  return nodes.filter((n) => n.skill.site === site && n.boards.some((b) => b.slug === board)).length;
}

function CapabilityRadar({
  boards,
  counts,
  active,
  onPick,
}: {
  boards: Board[];
  counts: Record<string, number>;
  active: string | null;
  onPick: (slug: string) => void;
}) {
  const max = Math.max(...boards.map((b) => counts[b.slug] ?? 0), 1);
  const cx = 110;
  const cy = 110;
  const r = 78;
  const points = boards.map((board, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 2;
    const rr = ((counts[board.slug] ?? 0) / max) * r;
    return { x: cx + rr * Math.cos(angle), y: cy + rr * Math.sin(angle), angle, board };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");
  const axes = boards.map((board, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 2;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (r + 22) * Math.cos(angle),
      ly: cy + (r + 22) * Math.sin(angle),
      board,
    };
  });

  return (
    <svg viewBox="-8 -8 236 236" className="mx-auto h-56 w-56" role="img" aria-label="四板块能力雷达">
      {[0.35, 0.7, 1].map((scale) => (
        <polygon
          key={scale}
          points={boards
            .map((_, i) => {
              const angle = -Math.PI / 2 + (i * Math.PI) / 2;
              return `${cx + r * scale * Math.cos(angle)},${cy + r * scale * Math.sin(angle)}`;
            })
            .join(" ")}
          fill="none"
          stroke="#e2e8f0"
        />
      ))}
      {axes.map((axis) => (
        <line key={axis.board.slug} x1={cx} y1={cy} x2={axis.x} y2={axis.y} stroke="#e2e8f0" />
      ))}
      <polygon points={polygon} fill="rgba(14, 165, 233, 0.18)" stroke="#0369a1" strokeWidth="1.5" />
      {points.map((p) => (
        <circle key={p.board.slug} cx={p.x} cy={p.y} r="3.5" fill="#0369a1" />
      ))}
      {axes.map((axis) => (
        <text
          key={axis.board.slug}
          x={axis.lx}
          y={axis.ly}
          textAnchor="middle"
          dominantBaseline="middle"
          className="cursor-pointer"
          fill={active === axis.board.slug ? "#0c4a6e" : "#64748b"}
          fontSize="11"
          onClick={() => onPick(axis.board.slug)}
        >
          {BOARD_SHORT[axis.board.slug] || axis.board.title}
        </text>
      ))}
    </svg>
  );
}

export function SkillAtlas({ nodes, boards }: { nodes: SkillNode[]; boards: Board[] }) {
  const [filter, setFilter] = useState<Filter>(EMPTY);

  const sites = useMemo(() => {
    const present = new Set(nodes.map((n) => n.skill.site));
    return SITE_ORDER.filter((id) => present.has(id)).map((id) => ({
      id,
      name: nodes.find((n) => n.skill.site === id)?.skill.siteName || SITE_SHORT[id],
      short: SITE_SHORT[id] || id,
    }));
  }, [nodes]);

  const types = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of nodes) {
      counts.set(node.skill.type, (counts.get(node.skill.type) ?? 0) + 1);
    }
    const known = TYPE_ORDER.filter((t) => counts.has(t));
    const extra = [...counts.keys()].filter((t) => !TYPE_ORDER.includes(t as (typeof TYPE_ORDER)[number]));
    return [...known, ...extra].map((type) => ({
      type,
      label: TYPE_LABEL[type] || type,
      count: counts.get(type) ?? 0,
    }));
  }, [nodes]);

  const boardCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const board of boards) {
      counts[board.slug] = nodes.filter((n) => n.boards.some((b) => b.slug === board.slug)).length;
    }
    return counts;
  }, [boards, nodes]);

  const maxCell = useMemo(() => {
    let max = 1;
    for (const board of boards) {
      for (const site of sites) {
        max = Math.max(max, cellCount(nodes, board.slug, site.id));
      }
    }
    return max;
  }, [boards, nodes, sites]);

  const filtered = useMemo(() => {
    return nodes.filter((node) => {
      if (filter.crossOnly && node.boards.length < 2) return false;
      if (filter.board && !node.boards.some((b) => b.slug === filter.board)) return false;
      if (filter.site && node.skill.site !== filter.site) return false;
      if (filter.type && node.skill.type !== filter.type) return false;
      return true;
    });
  }, [nodes, filter]);

  const crossCount = nodes.filter((n) => n.boards.length > 1).length;
  const active = Boolean(filter.board || filter.site || filter.type || filter.crossOnly);

  function toggleBoard(slug: string) {
    setFilter((f) => ({ ...f, board: f.board === slug && !f.site ? null : slug }));
  }

  function toggleCell(board: string, site: string) {
    setFilter((f) =>
      f.board === board && f.site === site ? { ...f, board: null, site: null } : { ...f, board, site },
    );
  }

  return (
    <div>
      <section className="grid items-center gap-8 border-t border-slate-200 pt-8 lg:grid-cols-[220px_1fr]">
        <CapabilityRadar boards={boards} counts={boardCounts} active={filter.board} onPick={toggleBoard} />
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">知识点</dt>
            <dd className="mt-1 text-3xl font-semibold text-slate-900">{nodes.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">板块</dt>
            <dd className="mt-1 text-3xl font-semibold text-slate-900">{boards.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">知识层</dt>
            <dd className="mt-1 text-3xl font-semibold text-slate-900">{sites.length}</dd>
          </div>
          <div>
            <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">跨维</dt>
            <dd className="mt-1 text-3xl font-semibold text-slate-900">{crossCount}</dd>
          </div>
        </dl>
      </section>

      <section className="mt-12">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">能力矩阵</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">行是履历板块，列是知识层。格子是交叉证据，点选可筛选下方清单。</p>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse text-sm">
            <thead>
              <tr>
                <th className="w-28 py-2 text-left font-mono text-[10px] uppercase tracking-wider text-slate-400">板块</th>
                {sites.map((site) => (
                  <th key={site.id} className="px-1 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => setFilter((f) => ({ ...f, site: f.site === site.id && !f.board ? null : site.id }))}
                      className={cn(
                        "font-mono text-[10px] uppercase tracking-wider",
                        filter.site === site.id ? "text-sky-800" : "text-slate-400 hover:text-slate-600",
                      )}
                    >
                      {site.short}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {boards.map((board) => (
                <tr key={board.slug} className="border-t border-slate-100">
                  <th className="py-2 text-left font-normal">
                    <button
                      type="button"
                      onClick={() => toggleBoard(board.slug)}
                      className={cn(
                        "text-left text-sm",
                        filter.board === board.slug ? "font-medium text-sky-800" : "text-slate-700 hover:text-sky-800",
                      )}
                    >
                      {board.title}
                    </button>
                    <p className="font-mono text-[10px] text-slate-400">{boardCounts[board.slug] ?? 0} 项</p>
                  </th>
                  {sites.map((site) => {
                    const count = cellCount(nodes, board.slug, site.id);
                    const selected = filter.board === board.slug && filter.site === site.id;
                    const heat = count / maxCell;
                    return (
                      <td key={site.id} className="px-1 py-2 text-center">
                        <button
                          type="button"
                          disabled={count === 0}
                          onClick={() => toggleCell(board.slug, site.id)}
                          aria-label={`${board.title} × ${site.name}，${count} 项`}
                          className={cn(
                            "mx-auto flex h-10 w-full max-w-[72px] items-center justify-center rounded font-mono text-sm",
                            count === 0 && "cursor-default text-slate-300",
                            count > 0 && !selected && "text-sky-900 hover:ring-1 hover:ring-sky-300",
                            selected && "ring-2 ring-sky-700 text-sky-950",
                          )}
                          style={
                            count > 0
                              ? { backgroundColor: `rgba(14, 165, 233, ${0.08 + heat * 0.28})` }
                              : undefined
                          }
                        >
                          {count || "·"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">知识形态</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {types.map((item) => {
            const on = filter.type === item.type;
            return (
              <li key={item.type}>
                <button
                  type="button"
                  onClick={() => setFilter((f) => ({ ...f, type: on ? null : item.type }))}
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-xs",
                    on ? "bg-sky-800 text-white" : "bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-900",
                  )}
                >
                  {item.label} {item.count}
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              onClick={() => setFilter((f) => ({ ...f, crossOnly: !f.crossOnly }))}
              className={cn(
                "rounded-full px-3 py-1 font-mono text-xs",
                filter.crossOnly ? "bg-sky-800 text-white" : "bg-slate-100 text-slate-700 hover:bg-sky-50",
              )}
            >
              仅跨维 {crossCount}
            </button>
          </li>
          {active ? (
            <li>
              <button
                type="button"
                onClick={() => setFilter(EMPTY)}
                className="rounded-full px-3 py-1 font-mono text-xs text-slate-500 hover:text-slate-800"
              >
                清除筛选
              </button>
            </li>
          ) : null}
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">
          技能清单 {filtered.length}
          {active ? ` / ${nodes.length}` : ""}
        </h2>
        <ul className="mt-4 space-y-5">
          {filtered.map((node) => (
            <li key={node.key} className="border-t border-slate-200 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <SkillChip skill={node.skill} />
                <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                  {TYPE_LABEL[node.skill.type] || node.skill.type}
                </span>
                {node.boards.length > 1 ? (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-sky-700">跨维</span>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {node.boards.map((board) => (
                  <BoardChip key={board.slug} board={board} />
                ))}
              </div>
              <p className="mt-2 text-sm text-slate-600">
                出现于{" "}
                {node.projects.map((project, i) => (
                  <span key={project.slug}>
                    {i > 0 ? "、" : null}
                    <Link href={`/projects/${project.slug}`} className="text-sky-800 hover:underline">
                      {project.title}
                    </Link>
                  </span>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
