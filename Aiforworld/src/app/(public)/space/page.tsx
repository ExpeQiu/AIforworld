import type { Metadata } from "next";
import Link from "next/link";
import { SpaceView } from "@/components/web/SpaceView";
import { getKnowledgeSpace } from "@/lib/knowledge-space";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "知识体系",
  description: "Aiforworld 知识空间：运营层、门户层与三座 Wiki 的统一架构。",
};

export default async function SpacePage() {
  const space = await getKnowledgeSpace();
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-8 lg:px-12">
        <nav className="text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <span>知识体系</span>
        </nav>
      </div>
      <SpaceView space={space} />
    </>
  );
}
