import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWithLinks, listProducts } from "@/lib/timeline";
import { ProductTemplate } from "@/components/ProductTemplate";

export function generateStaticParams() {
  return listProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) return { title: "产品" };
  return {
    title: node.product.title,
    description: node.product.summary,
    alternates: { canonical: `/products/${node.product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) notFound();
  return <ProductTemplate node={node} />;
}
