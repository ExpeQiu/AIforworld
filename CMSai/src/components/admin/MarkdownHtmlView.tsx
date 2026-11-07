"use client";

import { useMemo, useState } from "react";
import { marked } from "marked";
import { Button } from "@/components/ui/button";

marked.setOptions({ gfm: true, breaks: false });

export function MarkdownHtmlView({ source }: { source: string }) {
  const [copied, setCopied] = useState(false);
  const html = useMemo(() => {
    const text = source.trim();
    if (!text) return "";
    return marked.parse(text, { async: false }) as string;
  }, [source]);

  if (!html) {
    return (
      <div className="flex h-full items-center justify-center rounded-md border border-dashed border-[var(--border)] bg-white/60 text-sm text-[var(--muted)]">
        暂无正文，切换到编辑后开始写
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col gap-2">
      <div className="flex shrink-0 items-center justify-between">
        <p className="text-xs text-[var(--muted)]">Markdown → HTML</p>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={async () => {
            await navigator.clipboard.writeText(html);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          }}
        >
          {copied ? "已复制" : "复制 HTML"}
        </Button>
      </div>
      <pre className="min-h-0 flex-1 overflow-auto rounded-md border border-[var(--border)] bg-[#111c1b] p-4 font-mono text-xs leading-5 text-[#d2f59a] whitespace-pre-wrap break-words">
        {html}
      </pre>
    </div>
  );
}
