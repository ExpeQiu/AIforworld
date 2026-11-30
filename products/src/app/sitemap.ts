import type { MetadataRoute } from "next";
import { allSubsystemPaths } from "@/lib/platform-subsystems";
import { listProducts } from "@/lib/catalog";
import { productOrigin } from "@/lib/origins";
import { resourceBoards } from "@/lib/resource-boards";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = productOrigin();
  const paths = ["/", "/resources", ...listProducts().map((item) => `/${item.slug}`), ...allSubsystemPaths(), ...resourceBoards.map((board) => `/resources/${board.slug}`)];
  return paths.map((path) => ({
    url: `${base}${path === "/" ? "" : path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
  }));
}
