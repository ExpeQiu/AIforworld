"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";

export type SlugOption = { slug: string; title: string };

export function RelatedPicker({
  options,
  value,
  onChange,
  excludeSlug,
}: {
  options: SlugOption[];
  value: string[];
  onChange: (next: string[]) => void;
  excludeSlug?: string;
}) {
  const [q, setQ] = useState("");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return options
      .filter((o) => o.slug !== excludeSlug)
      .filter((o) => !needle || o.slug.includes(needle) || o.title.toLowerCase().includes(needle))
      .slice(0, 40);
  }, [options, q, excludeSlug]);

  function toggle(slug: string) {
    onChange(value.includes(slug) ? value.filter((s) => s !== slug) : [...value, slug]);
  }

  return (
    <div className="space-y-2">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="搜索本站 slug / 标题" />
      <div className="max-h-48 overflow-auto rounded-md border border-zinc-200 bg-white p-2">
        {filtered.map((o) => (
          <label key={o.slug} className="flex items-center gap-2 py-0.5 text-sm">
            <input type="checkbox" checked={value.includes(o.slug)} onChange={() => toggle(o.slug)} />
            <span className="font-mono text-xs">{o.slug}</span>
            <span className="truncate text-zinc-500">{o.title}</span>
          </label>
        ))}
        {filtered.length === 0 ? <p className="text-xs text-zinc-400">无匹配</p> : null}
      </div>
      {value.length ? (
        <p className="text-xs text-zinc-500">已选 {value.length}：{value.join(", ")}</p>
      ) : null}
    </div>
  );
}
