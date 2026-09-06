export function MarkdownPreview({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/).filter(Boolean);
  return (
    <div className="prose prose-sm max-w-none rounded-md border border-zinc-200 bg-zinc-50 p-4 text-sm">
      {blocks.length === 0 ? <p className="text-zinc-400">暂无正文</p> : null}
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines[0].startsWith("# ")) return <h1 key={i}>{lines[0].slice(2)}</h1>;
        if (lines[0].startsWith("## ")) return <h2 key={i}>{lines[0].slice(3)}</h2>;
        if (lines[0].startsWith("### ")) return <h3 key={i}>{lines[0].slice(4)}</h3>;
        if (lines.every((l) => l.trim().startsWith("- ") || l.trim().startsWith("* "))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{l.replace(/^\s*[-*]\s+/, "")}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap">
            {block}
          </p>
        );
      })}
    </div>
  );
}
