import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWithLinks, listProducts } from "@/lib/catalog";
import { ProductLanding } from "@/components/products/ProductLanding";
import { PracticeLanding } from "@/components/products/PracticeLanding";
import { ProductFallback } from "@/components/products/ProductFallback";

export function generateStaticParams() {
  return listProducts().map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) return { title: "产品" };
  const description = node.product.page?.description ?? node.product.summary;
  return {
    title: node.product.title,
    description,
    openGraph: { title: node.product.title, description, url: `/${slug}` },
    alternates: { canonical: `/${node.product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) notFound();
  if (node.product.page?.kind === "showcase") return <ProductLanding node={node} page={node.product.page} />;
  if (node.product.page?.kind === "practice") return <PracticeLanding node={node} design={node.product.page} />;
  return <ProductFallback node={node} />;
}
