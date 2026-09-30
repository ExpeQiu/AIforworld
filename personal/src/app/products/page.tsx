import type { Metadata } from "next";
import Link from "next/link";
import { CatalogBoard, type CatalogProject } from "@/components/ProductCatalog";
import { logResume } from "@/lib/log";
import { getProfile, listProjects, type Project } from "@/lib/timeline";

export const metadata: Metadata = {
  title: { absolute: "产品" },
  description: "从产品进入。自研包括吉利 AI 创作平台、GEO、AIforworld 的门户与 Wiki 和 CMSai、Geelyclaw。主导包括广汽服务与超境制造。",
  alternates: { canonical: "/products" },
};

const CONTEXT: Record<string, string> = {
  "geely-ai-creation": "吉利汽车 · 2025-07 至今",
  "geo-publishing-pipeline": "吉利汽车 · 2025-07 至今",
  "aiforworld-knowledge-platform": "自主阶段 · 2025",
  geelyclaw: "吉利汽车 · 2025-07 至今",
  "aion-one-click-service": "广汽新能源 · 2017–2021",
  "aion-repair-assistant": "广汽新能源 · 2017–2021",
  "chaojing-digital-suite": "超境 · 2022-06 至 2024-06",
  "chaojing-flexible-custom": "超境 · 2022-06 至 2024-06",
};

const SELF_PROJECTS = ["geely-ai-creation", "geelyclaw", "aiforworld-knowledge-platform", "geo-publishing-pipeline"];
const LEAD_PROJECTS = ["chaojing-digital-suite", "chaojing-flexible-custom", "aion-one-click-service", "aion-repair-assistant"];

function toCatalog(project: Project): CatalogProject {
  return {
    title: project.title,
    slug: project.slug,
    context: CONTEXT[project.slug] ?? project.period,
    summary: project.summary,
    products: project.resolvedProducts.map((product) => ({
      title: product.title,
      slug: product.slug,
      summary: product.summary,
    })),
  };
}

function resolveBoard(projects: Project[], slugs: string[]) {
  const bySlug = new Map(projects.map((project) => [project.slug, project]));
  const missing: string[] = [];
  const resolved = slugs.flatMap((slug) => {
    const project = bySlug.get(slug);
    if (!project) {
      missing.push(slug);
      return [];
    }
    return [toCatalog(project)];
  });
  return { resolved, missing };
}

export default function ProductsPage() {
  const profile = getProfile();
  const projects = listProjects();
  const self = resolveBoard(projects, SELF_PROJECTS);
  const lead = resolveBoard(projects, LEAD_PROJECTS);
  const missing = [...self.missing, ...lead.missing];
  const withoutProducts = [...self.resolved, ...lead.resolved].filter((project) => project.products.length === 0);

  logResume("info", "product_catalog_render", {
    self: self.resolved.map((project) => ({
      project: project.slug,
      products: project.products.map((product) => product.slug),
    })),
    lead: lead.resolved.map((project) => ({
      project: project.slug,
      products: project.products.map((product) => product.slug),
    })),
    missing,
    withoutProducts: withoutProducts.map((project) => project.slug),
  });
  if (missing.length) logResume("warn", "product_catalog_project_missing", { slugs: missing });
  if (withoutProducts.length) logResume("warn", "product_catalog_without_products", { slugs: withoutProducts.map((project) => project.slug) });

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <header className="max-w-3xl">
        <h1 className="text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">产品</h1>
        <p className="mt-5 text-lg leading-relaxed text-stone-600">先进入产品。项目说明这些产品是在哪一段做成的。</p>
        <p className="mt-4 text-sm text-stone-600">
          <Link href="/" className="font-medium text-stone-900 underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900">
            {profile.name}
          </Link>
          <span className="text-stone-400"> · 创作者</span>
        </p>
      </header>

      <div className="mt-12">
        <CatalogBoard
          title="自研项目"
          description="一个项目可以挂多个产品。从产品页进入，项目背景留在后面。"
          projects={self.resolved}
          tone="self"
        />
      </div>

      <div className="mt-14">
        <CatalogBoard
          title="主导项目"
          description="广汽新能源和超境任职期间主导的产品。"
          projects={lead.resolved}
          tone="lead"
        />
      </div>
    </div>
  );
}
