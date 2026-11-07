"use client";

import Link from "next/link";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  deleteMediaAction,
  publishMediaToCreativeAction,
  uploadMediaAction,
} from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { MEDIA_KINDS, mediaKindLabel, type MediaKindId } from "@/lib/media-kinds";
import { mediaDisplayUrl } from "@/lib/media-url";
import { cn } from "@/lib/utils";

export type MediaItem = {
  id: string;
  filename: string;
  mime: string;
  kind: string;
  size: number;
  url: string;
  createdAt: string;
};

export function MediaLibrary({
  items,
  canPublishToCreative = false,
}: {
  items: MediaItem[];
  canPublishToCreative?: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [filter, setFilter] = useState<"all" | MediaKindId>("all");
  const [uploadKind, setUploadKind] = useState<MediaKindId>("cover");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const k of MEDIA_KINDS) map[k.id] = 0;
    for (const item of items) {
      const key = item.kind || "other";
      map[key] = (map[key] || 0) + 1;
    }
    return map;
  }, [items]);

  const visible = useMemo(
    () => (filter === "all" ? items : items.filter((item) => item.kind === filter)),
    [items, filter]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs transition-colors",
            filter === "all"
              ? "bg-[var(--primary)] text-[var(--primary-fg)]"
              : "border border-[var(--border)] bg-white text-[var(--muted)] hover:text-[var(--foreground)]"
          )}
        >
          全部 {counts.all}
        </button>
        {MEDIA_KINDS.map((k) => (
          <button
            key={k.id}
            type="button"
            onClick={() => {
              setFilter(k.id);
              setUploadKind(k.id);
            }}
            className={cn(
              "rounded-md px-2.5 py-1 text-xs transition-colors",
              filter === k.id
                ? "bg-[var(--primary)] text-[var(--primary-fg)]"
                : "border border-[var(--border)] bg-white text-[var(--muted)] hover:text-[var(--foreground)]"
            )}
          >
            {k.label} {counts[k.id] || 0}
          </button>
        ))}
      </div>

      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          fd.set("kind", uploadKind);
          setError("");
          setOk("");
          start(async () => {
            const result = await uploadMediaAction(fd);
            if (!result.ok) setError(result.error);
            else {
              setOk(`已上传到「${mediaKindLabel(result.kind)}」`);
              e.currentTarget.reset();
              router.refresh();
            }
          });
        }}
      >
        <div>
          <p className="mb-1 text-xs text-[var(--muted)]">类型</p>
          <Select
            name="kind"
            value={uploadKind}
            onChange={(e) => setUploadKind(e.target.value as MediaKindId)}
            className="w-36"
          >
            {MEDIA_KINDS.map((k) => (
              <option key={k.id} value={k.id}>
                {k.label}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <p className="mb-1 text-xs text-[var(--muted)]">文件</p>
          <input type="file" name="file" accept="image/*" required className="text-sm" />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "上传中…" : "上传"}
        </Button>
      </form>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {ok ? (
        <p className="text-sm text-emerald-700">
          {ok}
          {canPublishToCreative && ok.includes("已上传") ? (
            <>
              {" · "}
              <Link href="/creative" className="underline">
                查看创意
              </Link>
            </>
          ) : null}
        </p>
      ) : null}

      {visible.length === 0 ? (
        <p className="text-sm text-[var(--muted)]">
          {filter === "all" ? "暂无素材" : `「${mediaKindLabel(filter)}」下暂无素材`}
        </p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <Card key={item.id} className="space-y-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaDisplayUrl(item.url)}
                alt={item.filename}
                className="h-36 w-full rounded object-cover"
              />
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium">{item.filename}</p>
                <span className="shrink-0 rounded bg-[var(--background)] px-1.5 py-0.5 text-[10px] text-[var(--muted)]">
                  {mediaKindLabel(item.kind)}
                </span>
              </div>
              <p className="font-mono text-xs text-[var(--muted)]">{item.url}</p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => navigator.clipboard.writeText(item.url)}
                >
                  复制路径
                </Button>
                {canPublishToCreative ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      setError("");
                      setOk("");
                      start(async () => {
                        const result = await publishMediaToCreativeAction(item.id);
                        if (!result.ok) {
                          setError(result.error);
                          return;
                        }
                        setOk(`已发布到创意草稿「${result.title}」`);
                        router.push(`/docs/${result.documentId}`);
                        router.refresh();
                      });
                    }}
                  >
                    发布到创意
                  </Button>
                ) : null}
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={pending}
                  onClick={() =>
                    start(async () => {
                      const result = await deleteMediaAction(item.id);
                      if (!result.ok) setError(result.error);
                      else router.refresh();
                    })
                  }
                >
                  删除
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
