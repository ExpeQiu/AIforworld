import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { catalogToCards, GROUP_LABELS } from "@/lib/catalog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: GROUP_LABELS["tech-ip"],
  description: "Aiforworld 能力 IP 列表。",
};

export default async function TechIPListPage() {
  const cards = await catalogToCards("tech-ip");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 md:py-14 lg:px-12">
      <header className="mb-10">
        <nav className="mb-4 text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <Link href="/hub" className="hover:underline">
            知识枢纽
          </Link>
          {" / "}
          <span>{GROUP_LABELS["tech-ip"]}</span>
        </nav>
        <h1 className="text-3xl font-bold text-slate-900">{GROUP_LABELS["tech-ip"]}</h1>
        <p className="mt-2 text-slate-600">可复用的能力品牌与落地路径。</p>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-slate-200"
          >
            <Image
              src={card.image}
              alt={card.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
            <h2 className="absolute left-5 top-5 text-lg font-medium text-white md:text-xl">
              {card.title}
            </h2>
          </Link>
        ))}
      </div>
    </div>
  );
}
