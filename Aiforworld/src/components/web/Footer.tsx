import type { CmsWikiLink } from "@/lib/cms-client";

export function Footer({
  siteName,
  wikiLinks,
}: {
  siteName: string;
  wikiLinks: CmsWikiLink[];
}) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:px-12">
        <ul className="grid gap-6 sm:grid-cols-3">
          {wikiLinks.map((wiki) => (
            <li key={wiki.key}>
              <a
                href={wiki.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block border-t border-white/20 pt-4 transition hover:border-sky-400"
              >
                <h3 className="text-lg font-semibold text-white">{wiki.label}</h3>
                <p className="mt-2 text-sm text-white/60">{wiki.summary}</p>
                <p className="mt-3 font-mono text-xs text-sky-300">
                  {wiki.href.replace(/^https?:\/\//, "")}
                </p>
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-center text-sm text-white/50 md:text-left">
          © {currentYear} {siteName}. 保留所有权利.
        </p>
      </div>
    </footer>
  );
}
