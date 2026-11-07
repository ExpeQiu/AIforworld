"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { MediaItem } from "@/components/admin/MediaLibrary";
import { MEDIA_KINDS, mediaKindLabel } from "@/lib/media-kinds";
import { mediaDisplayUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";

type InsertKind = "image" | "video";

function isLikelyVideoUrl(url: string) {
  return /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url) || /youtube\.com|youtu\.be|vimeo\.com/i.test(url);
}

function buildSnippet(kind: InsertKind, url: string, alt: string) {
  const href = url.trim();
  const title = alt.trim() || (kind === "image" ? "图片" : "视频");
  if (!href) return "";
  if (kind === "image") return `![${title}](${href})`;
  if (/youtube\.com|youtu\.be|vimeo\.com/i.test(href)) {
    return `[${title}](${href})`;
  }
  return `<video controls playsinline src="${href}"></video>`;
}

export function BodyMediaInsert({
  items,
  onInsert,
}: {
  items: MediaItem[];
  onInsert: (snippet: string) => void;
}) {
  const [open, setOpen] = useState<InsertKind | null>(null);
  const [url, setUrl] = useState("");
  const [alt, setAlt] = useState("");
  const [kindFilter, setKindFilter] = useState<string>("all");

  const library = useMemo(() => {
    if (kindFilter === "all") return items;
    return items.filter((item) => item.kind === kindFilter);
  }, [items, kindFilter]);

  function apply(kind: InsertKind, nextUrl = url, nextAlt = alt) {
    const snippet = buildSnippet(kind, nextUrl, nextAlt);
    if (!snippet) return;
    onInsert(snippet);
    setUrl("");
    setAlt("");
    setOpen(null);
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          size="sm"
          variant={open === "image" ? "default" : "outline"}
          onClick={() => setOpen((v) => (v === "image" ? null : "image"))}
        >
          插入图片
        </Button>
        <Button
          type="button"
          size="sm"
          variant={open === "video" ? "default" : "outline"}
          onClick={() => setOpen((v) => (v === "video" ? null : "video"))}
        >
          插入视频
        </Button>
      </div>

      {open ? (
        <div className="space-y-3 rounded-md border border-[var(--border)] bg-white p-3">
          <p className="text-xs text-[var(--muted)]">
            {open === "image"
              ? "插入 Markdown 图片：![说明](链接)"
              : "本地/直链用 <video>；YouTube/Vimeo 用链接"}
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Label className="mb-1 block text-xs">链接 URL</Label>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={open === "image" ? "https://… 或 /api/public/media/…" : "https://… 视频地址"}
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="mb-1 block text-xs">{open === "image" ? "说明文字" : "标题（外链时）"}</Label>
              <Input
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                placeholder={open === "image" ? "图片说明" : "视频标题"}
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" size="sm" disabled={!url.trim()} onClick={() => apply(open)}>
              插入到正文
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setOpen(null)}>
              取消
            </Button>
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-xs font-medium text-[var(--muted)]">从素材库选择</p>
              <select
                className="h-7 rounded border border-[var(--border)] bg-white px-2 text-xs"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
              >
                <option value="all">全部类型</option>
                {MEDIA_KINDS.map((k) => (
                  <option key={k.id} value={k.id}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
            {library.length === 0 ? (
              <p className="text-xs text-[var(--muted)]">暂无素材，请先到「媒体库」上传</p>
            ) : (
              <div className="grid max-h-40 grid-cols-4 gap-2 overflow-auto">
                {library.map((item) => {
                  const preferVideo = open === "video" || isLikelyVideoUrl(item.url);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={`${item.filename} · ${mediaKindLabel(item.kind)}`}
                      className={cn(
                        "overflow-hidden rounded border border-[var(--border)] text-left hover:border-[#2f5d3a]"
                      )}
                      onClick={() =>
                        apply(preferVideo && open === "video" ? "video" : open, item.url, item.filename.replace(/\.[^.]+$/, ""))
                      }
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={mediaDisplayUrl(item.url)} alt={item.filename} className="h-14 w-full object-cover" />
                      <p className="truncate px-1 py-0.5 text-[10px] text-[var(--muted)]">{mediaKindLabel(item.kind)}</p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
