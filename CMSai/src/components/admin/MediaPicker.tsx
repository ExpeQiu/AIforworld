"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/components/admin/MediaLibrary";
import { mediaDisplayUrl } from "@/lib/media-url";

export function MediaPicker({
  items,
  value,
  onChange,
}: {
  items: MediaItem[];
  value: string;
  onChange: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen((v) => !v)}>
          {open ? "收起媒体库" : "从媒体库选择"}
        </Button>
        {value ? (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
            清空
          </Button>
        ) : null}
      </div>
      {open ? (
        <div className="grid max-h-64 grid-cols-3 gap-2 overflow-auto rounded border border-zinc-200 p-2">
          {items.length === 0 ? (
            <p className="col-span-3 text-xs text-zinc-500">暂无素材，请先到「媒体库」上传</p>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                className="overflow-hidden rounded border border-zinc-200 hover:border-sky-500"
                onClick={() => {
                  onChange(item.url);
                  setOpen(false);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={mediaDisplayUrl(item.url)} alt={item.filename} className="h-16 w-full object-cover" />
              </button>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
