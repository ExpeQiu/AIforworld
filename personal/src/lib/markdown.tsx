import type { ReactNode } from "react";

export function renderMarkdown(body: string): ReactNode[] {
  return body
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("## ")) {
        return (
          <h2 key={idx} className="mt-8 text-xl font-semibold text-slate-900">
            {block.replace(/^##\s+/, "")}
          </h2>
        );
      }
      if (block.startsWith("- ")) {
        const items = block.split(/\n/).filter((l) => l.startsWith("- "));
        return (
          <ul key={idx} className="mt-4 list-disc space-y-2 pl-5 text-slate-700">
            {items.map((item, i) => (
              <li key={i}>{item.replace(/^-\s+/, "")}</li>
            ))}
          </ul>
        );
      }
      return (
        <p key={idx} className="mt-4 leading-relaxed text-slate-700">
          {block}
        </p>
      );
    });
}
