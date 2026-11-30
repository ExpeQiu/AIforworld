"use client";

import { cn } from "@/lib/utils";

type SiteOption = { id: string; name: string };

const GROUPS: { key: string; label: string; ids: string[] }[] = [
  { key: "portal", label: "门户", ids: ["aiforworld"] },
  { key: "wiki", label: "Wiki", ids: ["ai-wiki", "autocar-wiki", "fanc-wiki", "os-wiki"] },
  { key: "resume", label: "履历", ids: ["resume"] },
  { key: "product", label: "产品", ids: ["products"] },
];

export function SiteSwitcher({
  sites,
  currentId,
  pending = false,
  onSelect,
}: {
  sites: SiteOption[];
  currentId: string;
  pending?: boolean;
  onSelect: (siteId: string) => void;
}) {
  const byId = new Map(sites.map((s) => [s.id, s]));

  return (
    <div className="space-y-3" aria-busy={pending}>
      {GROUPS.map((group) => {
        const items = group.ids.map((id) => byId.get(id)).filter(Boolean) as SiteOption[];
        if (!items.length) return null;
        const nested = group.key === "wiki";
        return (
          <div key={group.key}>
            <p className="mb-1 px-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--sidebar-muted)]">
              {group.label}
            </p>
            <div className={cn("space-y-0.5", nested && "ml-1 border-l border-white/10 pl-2")}>
              {items.map((site) => {
                const active = site.id === currentId;
                return (
                  <button
                    key={site.id}
                    type="button"
                    disabled={pending}
                    onClick={() => onSelect(site.id)}
                    className={cn(
                      "flex w-full items-center rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                      active
                        ? "bg-[var(--accent)]/15 font-medium text-[var(--accent)]"
                        : "text-[var(--sidebar-fg)] hover:bg-white/5 hover:text-[#f2f4ed]",
                      pending && "opacity-60"
                    )}
                  >
                    {site.name}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
