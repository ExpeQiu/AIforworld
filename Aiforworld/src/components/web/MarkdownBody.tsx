import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { resolveCmsMediaUrl } from "@/lib/cms-client";

type Props = {
  source: string;
  className?: string;
};

function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/** CMS 偶发把 YAML 写进 body，渲染前剥掉，避免 `---` / `tags:` 原文露出 */
function stripLeakedFrontmatter(raw: string): string {
  const text = raw.replace(/^\uFEFF/, "").trimStart();
  if (!text.startsWith("---")) return text.trim();
  const match = text.match(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/);
  if (!match) return text.trim();
  return text.slice(match[0].length).trim();
}

export function MarkdownBody({ source, className }: Props) {
  const text = stripLeakedFrontmatter(source);
  if (!text) return null;

  return (
    <div className={className}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-10 border-b border-slate-200 pb-2 text-2xl font-semibold tracking-tight text-slate-900">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 text-xl font-semibold tracking-tight text-slate-900">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 text-lg font-medium text-slate-900">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-5 text-base font-medium text-slate-900">{children}</h4>
          ),
          p: ({ children }) => <p className="mt-4 leading-relaxed text-slate-700">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-slate-900">{children}</strong>,
          em: ({ children }) => <em className="italic text-slate-800">{children}</em>,
          ul: ({ children }) => (
            <ul className="mt-4 list-disc space-y-2 pl-5 text-slate-700">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="mt-4 border-l-2 border-sky-700/40 bg-slate-50 px-4 py-2 text-slate-600">
              {children}
            </blockquote>
          ),
          a: ({ href, children }) => {
            const target = href || "#";
            if (isInternalHref(target)) {
              return (
                <Link href={target} className="text-sky-800 hover:underline">
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={target}
                className="text-sky-800 hover:underline"
                target="_blank"
                rel="noreferrer"
              >
                {children}
              </a>
            );
          },
          code: ({ className: codeClassName, children }) => {
            const inline = !codeClassName;
            if (inline) {
              return (
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] text-slate-800">
                  {children}
                </code>
              );
            }
            return <code className={`font-mono text-[0.85em] leading-6 ${codeClassName || ""}`}>{children}</code>;
          },
          pre: ({ children }) => (
            <pre className="mt-4 overflow-x-auto rounded-md border border-slate-200 bg-slate-900 p-3 text-slate-100">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm text-slate-700">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border border-slate-200 bg-slate-50 px-2 py-1.5 text-left font-medium">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border border-slate-200 px-2 py-1.5 align-top">{children}</td>
          ),
          hr: () => <hr className="my-8 border-slate-200" />,
          img: ({ src, alt }) => {
            const resolved = resolveCmsMediaUrl(typeof src === "string" ? src : "");
            if (!resolved) return null;
            return (
              // eslint-disable-next-line @next/next/no-img-element -- body images may be CMS media or external
              <img
                src={resolved}
                alt={alt || ""}
                className="my-6 max-h-[28rem] w-full rounded-md border border-slate-200 object-contain"
              />
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
