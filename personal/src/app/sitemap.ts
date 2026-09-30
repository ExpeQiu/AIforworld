import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";
import { listBoards, listProducts, listProjects, listSkills, listStages } from "@/lib/timeline";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl();
  const paths = [
    "/",
    "/timeline",
    "/skills",
    "/products",
    ...listSkills().map((item) => `/skills/${item.slug}`),
    ...listProducts().map((item) => `/products/${item.slug}`),
    ...listProjects().map((item) => `/projects/${item.slug}`),
    ...listBoards().map((item) => `/boards/${item.slug}`),
    ...listStages().map((item) => `/stages/${item.slug}`),
  ];
  return paths.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.6,
  }));
}
