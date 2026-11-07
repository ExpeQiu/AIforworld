"use client";

import { useState, useTransition } from "react";
import { createPreviewLinkAction } from "@/lib/actions/preview";
import { Button } from "@/components/ui/button";

export function PreviewLinks({
  collection,
  slug,
  status,
  series,
}: {
  collection: string;
  slug: string;
  status: string;
  series?: string;
}) {
  const [pending, start] = useTransition();
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  return (
    <div className="space-y-2">
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() =>
          start(async () => {
            setError("");
            const result = await createPreviewLinkAction({ collection, slug, status, series });
            if (!result.ok) {
              setError("无法生成预览链接");
              return;
            }
            setUrl(result.url);
            window.open(result.url, "_blank", "noopener,noreferrer");
          })
        }
      >
        {status === "PUBLISHED" ? "打开门户" : "预览草稿"}
      </Button>
      {url ? (
        <p className="break-all font-mono text-xs text-[var(--muted)]">
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-[#2f5d3a] hover:underline">
            {url}
          </a>
        </p>
      ) : null}
      {error ? <p className="text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
