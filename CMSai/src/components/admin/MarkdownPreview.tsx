"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";

export function MarkdownPreview({ source }: { source: string }) {
  const text = source.trim();
  if (!text) {
    return (
      <div className="flex h-full items-center justify-center rounded-md border border-dashed border-[var(--border)] bg-white/60 text-sm text-[var(--muted)]">
        暂无正文，切换到编辑后开始写
      </div>
    );
  }

  return (
    <div className="md-preview h-full overflow-auto rounded-md border border-[var(--border)] bg-white px-5 py-4">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          video: ({ src, ...props }) => (
            <video
              {...props}
              src={src}
              controls
              playsInline
              className="my-3 max-h-96 w-full rounded-md border border-[var(--border)] bg-black"
            />
          ),
          h1: ({ children }) => (
            <h1 className="mb-4 mt-2 border-b border-[var(--border)] pb-2 text-2xl font-semibold tracking-tight text-[var(--foreground)]">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mb-3 mt-6 text-xl font-semibold tracking-tight text-[var(--foreground)]">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mb-2 mt-5 text-lg font-medium text-[var(--foreground)]">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mb-2 mt-4 text-base font-medium text-[var(--foreground)]">{children}</h4>
          ),
          p: ({ children }) => <p className="mb-3 leading-7 text-[var(--foreground)]/90">{children}</p>,
          ul: ({ children }) => <ul className="mb-3 list-disc space-y-1 pl-5 text-[var(--foreground)]/90">{children}</ul>,
          ol: ({ children }) => <ol className="mb-3 list-decimal space-y-1 pl-5 text-[var(--foreground)]/90">{children}</ol>,
          li: ({ children }) => <li className="leading-6">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="mb-3 border-l-2 border-[var(--accent)] bg-[var(--background)]/60 px-3 py-2 text-[var(--muted)]">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => (
            <a href={href} className="text-[#2f5d3a] underline underline-offset-2 hover:opacity-80" target="_blank" rel="noreferrer">
              {children}
            </a>
          ),
          code: ({ className, children }) => {
            const inline = !className;
            if (inline) {
              return (
                <code className="rounded bg-[var(--background)] px-1.5 py-0.5 font-mono text-[0.85em] text-[#1f3d2a]">
                  {children}
                </code>
              );
            }
            return (
              <code className={`block overflow-x-auto font-mono text-[0.85em] leading-6 ${className || ""}`}>
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="mb-3 overflow-x-auto rounded-md border border-[var(--border)] bg-[#111c1b] p-3 text-[#f2f4ed]">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="mb-3 overflow-x-auto">
              <table className="w-full border-collapse text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-[var(--border)] bg-[var(--background)] px-2 py-1.5 text-left font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => <td className="border border-[var(--border)] px-2 py-1.5 align-top">{children}</td>,
          hr: () => <hr className="my-6 border-[var(--border)]" />,
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src || ""} alt={alt || ""} className="my-3 max-h-80 rounded-md border border-[var(--border)] object-contain" />
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
