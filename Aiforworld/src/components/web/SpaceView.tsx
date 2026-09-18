import type { KnowledgeSpace, SpaceSite } from "@/lib/knowledge-space";

const KIND_LABEL: Record<SpaceSite["kind"], string> = {
  cms: "运营",
  portal: "门户",
  wiki: "百科",
  resume: "履历",
};

function siteById(space: KnowledgeSpace, id: string) {
  return space.sites.find((s) => s.id === id);
}

function SiteCard({ site }: { site: SpaceSite }) {
  const domains = site.domains || site.map_domains || [];
  const href = site.public_url || site.local_url;
  return (
    <article className="border-t border-slate-200 pt-4">
      <p className="font-mono text-xs uppercase tracking-wider text-slate-400">{KIND_LABEL[site.kind]}</p>
      <h3 className="mt-1 text-lg font-semibold text-slate-900">{site.name}</h3>
      <p className="mt-2 text-sm text-slate-600">{site.role}</p>
      {site.zones?.length ? (
        <p className="mt-2 text-xs text-slate-500">{site.zones.join(" · ")}</p>
      ) : null}
      {domains.length ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {domains.map((d) => (
            <li
              key={d.key}
              className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700"
            >
              {d.name}
            </li>
          ))}
        </ul>
      ) : null}
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block font-mono text-xs text-sky-700 hover:underline"
        >
          {href.replace(/^https?:\/\//, "")}
        </a>
      ) : null}
    </article>
  );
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

      <section className="mt-12 grid gap-10 sm:grid-cols-2 xl:grid-cols-4">
        {space.layers.map((layer) => (
          <div key={layer.id}>
            <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">{layer.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{layer.role}</p>
            <div className="mt-6 space-y-8">
              {layer.site_ids.map((id) => {
                const site = siteById(space, id);
                return site ? <SiteCard key={id} site={site} /> : null;
              })}
            </div>
          </div>
        ))}
      </section>

      <section className="mt-16">
        <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">试点阅读路径</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Agent 工程：先看门户里的系统形态，再读 Wiki 概念，最后对照履历项目证据。
        </p>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { site: "aiforworld", label: "1. Agent 系统", hrefPath: "/hub/agent-systems" },
            { site: "ai-wiki", label: "2. Agent Loop", hrefPath: "/concepts/agent-loop/" },
            { site: "resume", label: "3. 写作 Agent", hrefPath: "/projects/writing-agent" },
          ].map((step) => {
            const site = siteById(space, step.site);
            const base = (site?.public_url || site?.local_url || "").replace(/\/$/, "");
            return (
              <li key={step.label} className="border-t border-slate-200 pt-4">
                {base ? (
                  <a
                    href={`${base}${step.hrefPath}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-base font-semibold text-sky-800 hover:underline"
                  >
                    {step.label}
                  </a>
                ) : (
                  <span className="text-base font-semibold text-slate-900">{step.label}</span>
                )}
                <p className="mt-2 font-mono text-xs text-slate-500">{site?.name}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">跨站桥</h2>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          门户讲系统形态，Wiki 讲概念如何成立。桥是阅读路径，不是复制正文。
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-2">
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
