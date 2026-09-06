import Image from "next/image";
import Link from "next/link";

export type HubCard = {
  title: string;
  href: string;
  image: string;
  subtitle?: string;
};

export type HubLink = {
  label: string;
  href: string;
};

function HubCardItem({ title, href, image }: HubCard) {
  return (
    <Link
      href={href}
      className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-slate-200"
    >
      <Image
        src={image}
        alt={title}
        fill
        className="object-cover transition-transform duration-500 group-hover:scale-105"
        sizes="(max-width: 768px) 100vw, 33vw"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
        aria-hidden
      />
      <h3 className="pointer-events-none absolute left-5 top-5 text-lg font-medium text-white md:text-xl">
        {title}
      </h3>
    </Link>
  );
}

function HubSection({
  title,
  cards,
  columns = 3,
}: {
  title: string;
  cards: HubCard[];
  columns?: 2 | 3;
}) {
  const gridClass =
    columns === 3
      ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      : "grid grid-cols-1 gap-4 sm:grid-cols-2";

  return (
    <section className="mb-14 md:mb-20">
      <h2 className="mb-6 text-sm font-normal text-slate-400">{title}</h2>
      <div className={gridClass}>
        {cards.map((card) => (
          <HubCardItem key={card.href + card.title} {...card} />
        ))}
      </div>
    </section>
  );
}

export type HubSectionData = {
  title: string;
  cards: HubCard[];
};

type HubHomeProps = {
  sections: HubSectionData[];
  moreLinks: HubLink[];
};

export function HubHome({ sections, moreLinks }: HubHomeProps) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 md:py-14 lg:px-12">
      <div className="flex flex-col gap-10 lg:flex-row lg:gap-16">
        <div className="min-w-0 flex-1">
          {sections.map((section) => (
            <HubSection key={section.title} title={section.title} cards={section.cards} columns={3} />
          ))}
        </div>
        <aside className="lg:w-40 lg:shrink-0">
          <h2 className="mb-6 text-sm font-normal text-slate-400">更多</h2>
          <nav className="flex flex-row flex-wrap gap-x-8 gap-y-3 lg:flex-col lg:gap-y-4">
            {moreLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-base text-slate-900 transition-colors hover:text-slate-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  );
}
