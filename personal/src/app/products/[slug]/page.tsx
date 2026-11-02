import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductWithLinks, listProducts } from "@/lib/timeline";
import { ProductLanding } from "@/components/products/ProductLanding";
import { isShowcaseSlug, showcases } from "@/lib/product-showcase";
import "../products.css";
import { getPractice } from "@/lib/product-practices";
import { PracticeLanding } from "@/components/products/PracticeLanding";
import { ProductTemplate } from "@/components/ProductTemplate";

export function generateStaticParams() {
  return listProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; }>; }): Promise<Metadata> {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) return { title: "产品" };
  return {
    title: node.product.title,
    description: isShowcaseSlug(slug) ? showcases[slug].description : getPractice(slug)?.description ?? node.product.summary,
    openGraph: { title: node.product.title, description: isShowcaseSlug(slug) ? showcases[slug].description : getPractice(slug)?.description ?? node.product.summary, url: `/products/${slug}` },
    alternates: { canonical: `/products/${node.product.slug}` },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string; }>; }) {
  const { slug } = await params;
  const node = getProductWithLinks(slug);
  if (!node) notFound();
  if (isShowcaseSlug(slug)) return <ProductLanding slug={slug} node={node} />;
  const practice = getPractice(slug);
  return practice ? <PracticeLanding node={node} design={practice} /> : <ProductTemplate node={node} />;
}
