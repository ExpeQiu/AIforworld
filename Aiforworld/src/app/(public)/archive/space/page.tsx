import type { Metadata } from "next";
import Link from "next/link";
import { SpaceView } from "@/components/web/SpaceView";
import { getKnowledgeSpace } from "@/lib/knowledge-space";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "知识体系（归档）",
  description: "已归档的知识空间分层与跨站桥视图。当前内容入口为 /articles。",
  robots: { index: false, follow: false },
};

export default async function ArchivedSpacePage() {
  const space = await getKnowledgeSpace();
  return (
    <>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-8 lg:px-12">
        <nav className="text-sm text-slate-500" aria-label="面包屑">
          <Link href="/" className="hover:underline">
            首页
          </Link>
          {" / "}
          <Link href="/archive/space" className="hover:underline">
            归档
          </Link>
          {" / "}
          <span>知识体系</span>
        </nav>
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          本页已归档。系列长文请前往{" "}
          <Link href="/articles" className="font-medium underline">
            /articles
          </Link>
          。
        </div>
      </div>
      <SpaceView space={space} />
    </>
  );
}
