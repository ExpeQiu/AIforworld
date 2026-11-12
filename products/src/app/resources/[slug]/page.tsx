import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResourceBoard } from "@/components/products/ResourceBoard";
import { logProduct } from "@/lib/log";
import { getResourceBoard, resourceBoards } from "@/lib/resource-boards";

export function generateStaticParams() {
  return resourceBoards.map((board) => ({ slug: board.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const board = getResourceBoard(slug);
  if (!board) return { title: "资源" };
  return {
    title: board.title,
    description: board.summary,
    alternates: { canonical: `/resources/${board.slug}` },
  };
}

export default async function ResourcePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const board = getResourceBoard(slug);
  if (!board) {
    logProduct("warn", "resource_board_missing", { slug });
    notFound();
  }
  logProduct("info", "resource_board", { slug: board.slug, cards: board.items.length });
  return <ResourceBoard board={board} />;
}
