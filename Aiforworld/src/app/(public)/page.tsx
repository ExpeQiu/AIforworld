import Link from "next/link";
import { getSiteSettings } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const site = await getSiteSettings();
  return (
    <div>
      <section className="relative isolate overflow-hidden bg-slate-950 text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 70% 20%, #0284c7 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 10% 80%, #334155 0%, transparent 50%)",
          }}
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-7xl flex-col justify-center px-4 py-20 sm:px-8 lg:px-12">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-sky-300/80">
            Brand Portal
          </p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl">
            {site.name}
          </h1>
          <p className="mt-5 max-w-xl text-xl text-white/80 sm:text-2xl">
            {site.slogan}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            {site.heroCtas.map((cta, i) => (
              <Link
                key={`${cta.href}-${cta.label}`}
                href={cta.href}
                className={
                  i === 0
                    ? "rounded-md bg-white px-5 py-2.5 text-sm font-medium text-slate-950 transition hover:bg-sky-100"
                    : "rounded-md border border-white/30 px-5 py-2.5 text-sm font-medium text-white transition hover:border-white hover:bg-white/10"
                }
              >
                {cta.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-8 lg:px-12">
        <h2 className="text-sm font-normal uppercase tracking-wider text-slate-400">
          知识站群
        </h2>
        <p className="mt-2 max-w-2xl text-slate-600">
          门户串联三座 Wiki。分层、领域与跨站桥见{" "}
          <Link href="/space" className="text-sky-700 hover:underline">
            知识体系
          </Link>
          。
        </p>
        <ul className="mt-8 grid gap-6 sm:grid-cols-3">
          {site.wikiLinks.map((wiki) => (
            <li key={wiki.key}>
              <a
                href={wiki.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block border-t border-slate-200 pt-4 transition hover:border-sky-500"
              >
                <h3 className="text-lg font-semibold text-slate-900">{wiki.label}</h3>
                <p className="mt-2 text-sm text-slate-600">{wiki.summary}</p>
                <p className="mt-3 font-mono text-xs text-sky-700">
                  {wiki.href.replace(/^https?:\/\//, "")}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
