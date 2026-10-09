import type { EvidenceItem } from "@/lib/evidence";

export function EvidenceList({ items }: { items: EvidenceItem[] }) {
  if (!items.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-sm uppercase tracking-wider text-slate-400">相关资料与参考</h2>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={`${item.href}-${item.title}`}>
            <a
              href={item.href}
              className="text-sm text-sky-800 hover:underline"
              {...(item.href.startsWith("/")
                ? {}
                : { target: "_blank", rel: "noopener noreferrer" })}
            >
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
