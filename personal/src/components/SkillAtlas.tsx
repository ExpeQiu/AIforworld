"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { DimChip } from "@/components/DimChip";
import { BoardChip } from "@/components/BoardChip";
import { ProductChip } from "@/components/ProductChip";
import { cn } from "@/lib/utils";
import type { ProductLine } from "@/lib/labels";
import {
  cellCount,
  filterSkillRows,
  isCrossBoard,
  matrixMaxCell,
  type MatrixFilter,
  type MatrixSkill,
} from "@/lib/skill-matrix";

type Board = { title: string; slug: string; short?: string };
type Product = { title: string; slug: string; line: ProductLine };

type Filter = MatrixFilter;

const EMPTY: Filter = { board: null, skill: null, crossOnly: false };

function CoverageChart({
  skills,
  active,
  onPick,
}: {
  skills: MatrixSkill[];
  active: string | null;
  onPick: (slug: string) => void;
}) {
  const n = Math.max(skills.length, 3);
  const cx = 130;
  const cy = 130;
  const r = 86;
  const max = Math.max(...skills.map((skill) => skill.projects.length), 1);
  const points = skills.map((skill, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const rr = (skill.projects.length / max) * r;
    return { x: cx + rr * Math.cos(angle), y: cy + rr * Math.sin(angle), skill };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");
  const axes = skills.map((skill, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
      lx: cx + (r + 28) * Math.cos(angle),
      ly: cy + (r + 28) * Math.sin(angle),
      skill,
    };
  });

  return (
    <svg viewBox="0 0 260 260" className="mx-auto h-64 w-64" role="img" aria-label="技能项目覆盖，按关联项目数归一化">
      {[0.35, 0.7, 1].map((scale) => (
        <polygon
          key={scale}
          points={skills
            .map((_, i) => {
              const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
              return `${cx + r * scale * Math.cos(angle)},${cy + r * scale * Math.sin(angle)}`;
            })
            .join(" ")}
          fill="none"
          stroke="#e2e8f0"
        />
      ))}
      {axes.map((axis) => (
        <line key={axis.skill.slug} x1={cx} y1={cy} x2={axis.x} y2={axis.y} stroke="#e2e8f0" />
      ))}
      <polygon points={polygon} fill="rgba(53, 98, 76, 0.16)" stroke="#35624c" strokeWidth="1.5" />
      {points.map((p) => (
        <circle key={p.skill.slug} cx={p.x} cy={p.y} r="3.5" fill="#35624c" />
      ))}
      {axes.map((axis) => (
        <text
          key={axis.skill.slug}
          x={axis.lx}
          y={axis.ly}
          textAnchor="middle"
          dominantBaseline="middle"
          className="cursor-pointer"
          fill={active === axis.skill.slug ? "#312e81" : "#64748b"}
          fontSize="11"
          onClick={() => onPick(axis.skill.slug)}
        >
          {axis.skill.title}
        </text>
      ))}
    </svg>
  );
}

export function SkillAtlas({
  skills,
  boards,
  products,
}: {
  skills: MatrixSkill[];
  boards: Board[];
  products: Product[];
}) {
  const [filter, setFilter] = useState<Filter>(EMPTY);
  const productMap = useMemo(() => new Map(products.map((p) => [p.slug, p])), [products]);
  const maxCell = useMemo(() => matrixMaxCell(skills, boards), [boards, skills]);
  const rows = useMemo(() => filterSkillRows(skills, filter), [skills, filter]);
  const crossCount = skills.filter((skill) => isCrossBoard(skill)).length;
  const active = Boolean(filter.board || filter.skill || filter.crossOnly);

  function toggleSkill(slug: string) {
    setFilter((f) => ({ ...f, skill: f.skill === slug && !f.board ? null : slug }));
  }

  function toggleBoard(slug: string) {
    setFilter((f) => ({ ...f, board: f.board === slug && !f.skill ? null : slug }));
  }

  function toggleCell(skill: string, board: string) {
    setFilter((f) =>
      f.skill === skill && f.board === board ? { ...f, skill: null, board: null } : { ...f, skill, board },
    );
  }

  return (
    <div>
      <section className="grid items-center gap-8 border-t border-slate-200 pt-8 lg:grid-cols-[260px_1fr]">
        <CoverageChart skills={skills} active={filter.skill} onPick={toggleSkill} />
        <div>
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">技能维</dt>
              <dd className="mt-1 text-3xl font-semibold text-slate-900">{skills.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">板块</dt>
              <dd className="mt-1 text-3xl font-semibold text-slate-900">{boards.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">产品</dt>
              <dd className="mt-1 text-3xl font-semibold text-slate-900">{products.length}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-wider text-slate-400">跨板块</dt>
              <dd className="mt-1 text-3xl font-semibold text-slate-900">{crossCount}</dd>
            </div>
          </dl>
          <p className="mt-4 max-w-xl text-sm text-slate-600">
            图形按各技能关联项目数相对最大值归一化，不是能力评分。实际数量见右侧数字与矩阵格子。
          </p>
          <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-slate-500">
            {skills.map((skill) => (
              <li key={skill.slug}>
                <button
                  type="button"
                  onClick={() => toggleSkill(skill.slug)}
                  aria-pressed={filter.skill === skill.slug}
                  className={filter.skill === skill.slug ? "text-emerald-800" : "hover:text-slate-700"}
                >
                  {skill.title} {skill.projects.length}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">技能项目覆盖</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          格子是该技能与该板块的项目交集（同一项目只计一次）。点选后下方清单只展示交集；跨板块表示该技能在全部内容里覆盖至少两个板块。
        </p>
        <p className="mt-3 text-xs text-slate-500 sm:hidden">横向滑动矩阵查看全部领域，或使用下方技能清单。</p>
        <div className="mt-5 overflow-x-auto" role="region" aria-label="技能与领域项目矩阵，可横向滚动" tabIndex={0}>
          <table className="w-full min-w-[560px] border-collapse text-sm">
            <caption className="sr-only">技能与领域关联项目数量，选择非空单元格查看交集。</caption>
            <thead>
              <tr>
                <th className="w-28 py-2 text-left font-mono text-[10px] uppercase tracking-wider text-slate-400">技能</th>
                {boards.map((board) => (
                  <th key={board.slug} className="px-1 py-2 text-center">
                    <button
                      type="button"
                      onClick={() => toggleBoard(board.slug)}
                      aria-pressed={filter.board === board.slug && !filter.skill}
                      className={cn(
                        "font-mono text-[10px] uppercase tracking-wider",
                        filter.board === board.slug ? "text-emerald-800" : "text-slate-400 hover:text-slate-600",
                      )}
                    >
                      {board.short || board.title}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {skills.map((skill) => (
                <tr key={skill.slug} className="border-t border-slate-100">
                  <th className="py-2 text-left font-normal">
                    <button
                      type="button"
                      onClick={() => toggleSkill(skill.slug)}
                      aria-pressed={filter.skill === skill.slug && !filter.board}
                      className={cn(
                        "text-left text-sm",
                        filter.skill === skill.slug ? "font-medium text-emerald-800" : "text-slate-700 hover:text-emerald-800",
                      )}
                    >
                      {skill.title}
                    </button>
                    <p className="font-mono text-[10px] text-slate-400">{skill.projects.length} 项</p>
                  </th>
                  {boards.map((board) => {
                    const count = cellCount(skill, board.slug);
                    const selected = filter.skill === skill.slug && filter.board === board.slug;
                    const heat = count / maxCell;
                    return (
                      <td key={board.slug} className="px-1 py-2 text-center">
                        <button
                          type="button"
                          disabled={count === 0}
                          onClick={() => toggleCell(skill.slug, board.slug)}
                          aria-label={`${skill.title} × ${board.title}，交集 ${count} 个项目`}
                          aria-pressed={selected}
                          className={cn(
                            "mx-auto flex h-10 w-full max-w-[72px] items-center justify-center rounded font-mono text-sm",
                            count === 0 && "cursor-default text-slate-300",
                            count > 0 && !selected && "text-emerald-900 hover:ring-1 hover:ring-emerald-300",
                            selected && "ring-2 ring-emerald-700 text-emerald-950",
                          )}
                          style={
                            count > 0 ? { backgroundColor: `rgba(53, 98, 76, ${0.08 + heat * 0.28})` } : undefined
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
        <ul className="flex flex-wrap gap-2">
          <li>
            <button
              type="button"
              onClick={() => setFilter((f) => ({ ...f, crossOnly: !f.crossOnly }))}
              aria-pressed={filter.crossOnly}
              className={cn(
                "rounded-full px-3 py-1 font-mono text-xs",
                filter.crossOnly ? "bg-emerald-800 text-white" : "bg-slate-100 text-slate-700 hover:bg-emerald-50",
              )}
            >
              仅跨板块 {crossCount}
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
        <h2 aria-live="polite" className="text-sm uppercase tracking-wider text-slate-400">
          技能清单 {rows.length}
          {active ? ` / ${skills.length}` : ""}
        </h2>
        <ul className="mt-4 space-y-5">
          {rows.map((row) => (
            <li key={row.skill.slug} className="border-t border-slate-200 pt-4">
              <details open={active}>
                <summary className="cursor-pointer py-2 text-base text-slate-800">{row.skill.title}<span className="ml-4 text-xs text-slate-500">{row.projects.length} 项关联实践 · 展开查看</span></summary>
              <div className="flex flex-wrap items-center gap-2">
                <DimChip skill={row.skill} />
                {row.crossBoard ? (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-emerald-700">跨板块</span>
                ) : null}
              </div>
              {row.skill.summary ? <p className="mt-2 text-sm text-slate-600">{row.skill.summary}</p> : null}
              <div className="mt-2 flex flex-wrap gap-2">
                {row.skill.projects
                  .flatMap((project) => project.boards)
                  .filter((slug, i, all) => all.indexOf(slug) === i)
                  .map((slug) => {
                    const board = boards.find((item) => item.slug === slug);
                    return board ? <BoardChip key={slug} board={board} /> : null;
                  })}
              </div>
              {row.products.length ? (
                <div className="mt-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">该技能关联产品</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {row.products.map((item) => {
                      const product = productMap.get(item.slug);
                      return product ? <ProductChip key={item.slug} product={product} /> : null;
                    })}
                  </div>
                </div>
              ) : null}
              <p className="mt-2 text-sm text-slate-600">
                {filter.board ? "该板块交集 " : "出现于 "}
                {row.projects.length
                  ? row.projects.map((project, i) => (
                      <span key={project.slug}>
                        {i > 0 ? "、" : null}
                        <Link href={`/projects/${project.slug}`} className="text-sky-800 hover:underline">
                          {project.title}
                        </Link>
                      </span>
                    ))
                  : "无项目"}
              </p>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
