import Link from "next/link";
import { ProductFooter, ProductNav } from "@/components/products/ProductChrome";
import { ResourceCatalog } from "@/components/products/ResourceCatalog";
import { resourceBoards, type ResourceBoard as ResourceBoardData } from "@/lib/resource-boards";

export function ResourceBoard({ board }: { board: ResourceBoardData }) {
  return (
    <div className="product-site portfolio">
      <ProductNav name="资源目录" />
      <main className="product-container">
        <header className="resource-board"><h1>资源目录</h1></header>
        <nav className="resource-tabs" aria-label="资源分类">
          {resourceBoards.map(({ slug, title }) => (
            <Link key={slug} href={`/resources/${slug}`} aria-current={slug === board.slug ? "page" : undefined}>
              {title}
            </Link>
          ))}
        </nav>
        <p className="resource-lead">{board.summary}</p>
        <ResourceCatalog key={board.slug} board={board} />
      </main>
      <div className="product-container"><ProductFooter /></div>
    </div>
  );
}
