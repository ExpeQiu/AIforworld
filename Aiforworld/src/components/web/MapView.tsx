"use client";

import Image from "next/image";
import { useState } from "react";
import type { MapDomain, MapTechnique } from "@/lib/map/mock-domains";
import { buildMapLayout, getBorderColor } from "@/lib/map/layout";

function MapBlock({
  technique,
  borderColor,
  vertical = false,
  selected,
  onSelect,
}: {
  technique: MapTechnique;
  borderColor: string;
  vertical?: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`flex min-h-[72px] w-full flex-1 items-center justify-center rounded-sm border-2 bg-white px-3 py-4 text-center transition-shadow hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 ${
        selected ? "shadow-md ring-2 ring-slate-300" : ""
      } ${vertical ? "px-2 py-6" : ""}`}
      style={{ borderColor }}
    >
      <span
        className={`text-sm font-medium leading-snug text-slate-900 ${
          vertical ? "[writing-mode:vertical-rl] tracking-wide" : ""
        }`}
      >
        {technique.name}
      </span>
    </button>
  );
}

function GridDiagram({
  rows,
  sidebars,
  allTechniques,
  selectedId,
  onSelect,
}: {
  rows: ReturnType<typeof buildMapLayout>["rows"];
  sidebars: MapTechnique[];
  allTechniques: MapTechnique[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const total = allTechniques.length;

  return (
    <div className="flex gap-2">
      <div className="min-w-0 flex-1 space-y-2">
        {rows.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`grid gap-2 ${
              row.length === 1 && row[0].colSpan === 3
                ? "grid-cols-1"
                : "grid-cols-3"
            }`}
          >
            {row.map((cell) => {
              const globalIdx = allTechniques.findIndex(
                (t) => t.id === cell.technique.id
              );
              return (
                <div
                  key={cell.technique.id}
                  className={cell.colSpan === 3 ? "col-span-3" : ""}
                >
                  <MapBlock
                    technique={cell.technique}
                    borderColor={getBorderColor(globalIdx, total)}
                    selected={selectedId === cell.technique.id}
                    onSelect={() => onSelect(cell.technique.id)}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {sidebars.length > 0 && (
        <div className="flex shrink-0 gap-2 self-stretch">
          {sidebars.map((tech) => {
            const globalIdx = allTechniques.findIndex((t) => t.id === tech.id);
            return (
              <div key={tech.id} className="flex w-[52px]">
                <MapBlock
                  technique={tech}
                  borderColor={getBorderColor(globalIdx, total)}
                  vertical
                  selected={selectedId === tech.id}
                  onSelect={() => onSelect(tech.id)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DomainSection({ domain }: { domain: MapDomain }) {
  const roots = domain.techniques
    .filter((t) => !t.parentId)
    .sort((a, b) => a.order - b.order);
  const layout = buildMapLayout(domain.techniques);
  const [selectedId, setSelectedId] = useState<string | null>(
    roots[0]?.id ?? null
  );

  const selected = roots.find((t) => t.id === selectedId) ?? roots[0];
  const imageSrc =
    selected?.coverImage ||
    domain.backgroundImage ||
    "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80";

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
      <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h2 className="text-xl font-semibold text-slate-900">{domain.name}</h2>
        <span className="text-sm text-slate-500">
          {roots.length} 项技术布局
        </span>
      </div>

      {roots.length === 0 ? (
        <p className="text-slate-500">暂无技术节点</p>
      ) : (
        <>
          <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:gap-12">
            <div className="relative aspect-[4/3] min-w-0 overflow-hidden rounded-lg border border-slate-200 bg-white lg:flex-[2]">
              <Image
                key={selected?.id ?? "default"}
                src={imageSrc}
                alt={selected?.name ?? domain.name}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 66vw, 100vw"
              />
            </div>
            <div className="min-w-0 lg:flex-1">
              <GridDiagram
                rows={layout.rows}
                sidebars={layout.sidebars}
                allTechniques={roots}
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            </div>
          </div>

          {selected && (
            <div className="mt-8 border-t border-slate-100 pt-6">
              <h3 className="text-lg font-semibold text-slate-900">
                {selected.name}
              </h3>
              {selected.description && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {selected.description}
                </p>
              )}
              {selected.keyInnovation && (
                <p className="mt-2 text-sm leading-relaxed text-slate-500">
                  {selected.keyInnovation}
                </p>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}

export function MapView({ domains }: { domains: MapDomain[] }) {
  return (
    <div className="mt-8 space-y-10">
      {[...domains]
        .sort((a, b) => a.order - b.order)
        .map((domain) => (
          <DomainSection key={domain.id} domain={domain} />
        ))}
    </div>
  );
}
