"use client";

import { useState, useTransition } from "react";
import { deleteMediaAction, uploadMediaAction } from "@/lib/actions/media";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export type MediaItem = {
  id: string;
  filename: string;
  mime: string;
  size: number;
  url: string;
  createdAt: string;
};

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");

  return (
    <div className="space-y-4">
      <form
        className="flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          setError("");
          setOk("");
          start(async () => {
            const result = await uploadMediaAction(fd);
            if (!result.ok) setError(result.error);
            else {
              setOk(`已上传 ${result.id}`);
              e.currentTarget.reset();
            }
          });
        }}
      >
        <input type="file" name="file" accept="image/*" required className="text-sm" />
        <Button type="submit" disabled={pending}>
          {pending ? "上传中…" : "上传"}
        </Button>
      </form>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {ok ? <p className="text-sm text-emerald-700">{ok}</p> : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id} className="space-y-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt={item.filename} className="h-36 w-full rounded object-cover" />
            <p className="truncate text-sm font-medium">{item.filename}</p>
            <p className="font-mono text-xs text-zinc-500">{item.url}</p>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => navigator.clipboard.writeText(item.url)}
              >
                复制路径
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={pending}
                onClick={() =>
                  start(async () => {
                    const result = await deleteMediaAction(item.id);
                    if (!result.ok) setError(result.error);
                  })
                }
              >
                删除
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
