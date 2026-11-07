import type { Metadata } from "next";
import { MapView } from "@/components/web/MapView";
import { getKnowledgeMap } from "@/lib/map/mock-domains";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "知识地图",
  description: "可视化 AI 技术体系：Agent、知识检索与物理 AI。",
};

export default async function MapPage() {
  let domains: Awaited<ReturnType<typeof getKnowledgeMap>>["domains"] = [];
  try {
    domains = (await getKnowledgeMap()).domains;
  } catch (err) {
    console.error("[map] getKnowledgeMap failed:", err);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:px-12">
      <h1 className="text-3xl font-bold text-slate-900">知识地图</h1>
      <p className="mt-2 text-slate-600">可视化技术体系，块状布局展示领域与技术节点</p>

      {domains.length === 0 ? (
        <p className="mt-8 text-slate-500">暂无知识地图数据。</p>
      ) : (
        <MapView domains={domains} />
      )}
    </div>
  );
}
