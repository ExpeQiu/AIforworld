import type { KnowledgeSpace } from "@/lib/knowledge-space";

function siteById(space: KnowledgeSpace, id: string) {
  return space.sites.find((s) => s.id === id);
}

export function SpaceView({ space }: { space: KnowledgeSpace }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Knowledge Space</p>
      <h1 className="mt-3 text-3xl font-bold text-slate-900">{space.name}</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        {space.slogan}。一层运营、一层门户、一层百科、一层履历，共用同一套知识架构。
      </p>
      <p className="mt-3 font-mono text-xs text-slate-400">
        v{space.version} · 真源 {space.truth} · {space.updated}
      </p>

      <section className="mt-16">
        <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">跨站桥</h2>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {space.bridges.map((bridge) => {
            const from = siteById(space, bridge.from.site);
            const to = siteById(space, bridge.to.site);
            return (
              <li key={bridge.id} className="border-t border-slate-200 pt-4">
                <h3 className="text-base font-semibold text-slate-900">{bridge.title}</h3>
                <p className="mt-2 font-mono text-xs text-sky-800">
                  {from?.name || bridge.from.site} / {bridge.from.ref}
                  <span className="mx-2 text-slate-400">→</span>
                  {to?.name || bridge.to.site} / {bridge.to.ref}
                </p>
                <p className="mt-2 text-sm text-slate-600">{bridge.note}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
