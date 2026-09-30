import Link from "next/link";
import { lineLabel, type ProductLine } from "@/lib/labels";
import { cn } from "@/lib/utils";

const LINE_CLASS: Record<ProductLine, string> = {
  sap: "bg-violet-50 text-violet-800 hover:bg-violet-100",
  scrm: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  self: "bg-sky-50 text-sky-800 hover:bg-sky-100",
  led: "bg-amber-50 text-amber-950 hover:bg-amber-100",
};

type ProductRef = {
  title: string;
  slug: string;
  line: ProductLine;
};

export function ProductChip({ product }: { product: ProductRef }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-xs", LINE_CLASS[product.line])}
    >
      <span>{product.title}</span>
      <span className="opacity-60">{lineLabel(product.line)}</span>
    </Link>
  );
}

export function ProductChipList({ products }: { products: ProductRef[] }) {
  if (!products.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {products.map((product) => (
        <li key={product.slug}>
          <ProductChip product={product} />
        </li>
      ))}
    </ul>
  );
}
