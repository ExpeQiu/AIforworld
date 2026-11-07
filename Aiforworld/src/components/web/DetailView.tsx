import Link from "next/link";

type DetailViewProps = {
  title: string;
  summary?: string;
  body?: string;
  listHref: string;
  listLabel: string;
};

function renderParagraphs(body: string) {
  return body
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => {
      if (block.startsWith("## ")) {
        return (
          <h2
            key={idx}
            className="mt-8 text-xl font-semibold text-slate-900"
          >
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

export function DetailView({
  title,
  summary,
  body,
  listHref,
  listLabel,
}: DetailViewProps) {
  return (
    <article className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
        <Link href="/" className="hover:underline">
          首页
        </Link>
        {" / "}
        <Link href={listHref} className="hover:underline">
          {listLabel}
        </Link>
        {" / "}
        <span>{title}</span>
      </nav>
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          {title}
        </h1>
        {summary && (
          <p className="mt-3 text-lg text-slate-600">{summary}</p>
        )}
      </header>
      <div className="prose-slate mt-8">
        {body ? (
          renderParagraphs(body)
        ) : (
          <p className="text-slate-500">内容筹备中。</p>
        )}
      </div>
    </article>
  );
}
