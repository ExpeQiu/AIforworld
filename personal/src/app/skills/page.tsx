import type { Metadata } from "next";
import { listBoards, listProducts, listSkillNodes } from "@/lib/timeline";
import { SkillAtlas } from "@/components/SkillAtlas";
import type { MatrixSkill } from "@/lib/skill-matrix";

export const metadata: Metadata = {
  title: "技能图谱",
  description: "一人公司六维技能与板块项目交集。",
  alternates: { canonical: "/skills" },
};

export default function SkillsPage() {
  const nodes = listSkillNodes();
  const boards = listBoards().map((board) => ({
    title: board.title,
    slug: board.slug,
    short: board.short,
  }));
  const products = listProducts().map((product) => ({
    title: product.title,
    slug: product.slug,
    line: product.line,
  }));
  const skills: MatrixSkill[] = nodes.map((node) => ({
    slug: node.skill.slug,
    title: node.skill.title,
    summary: node.skill.summary,
    products: node.products,
    projects: node.projects,
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Skills</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">技能图谱</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        对齐一人公司六维。矩阵数字是技能与板块的项目交集；产品标签始终是该技能的全部关联产品，不随板块筛选变化。
      </p>
      <div className="mt-10">
        <SkillAtlas skills={skills} boards={boards} products={products} />
      </div>
    </div>
  );
}
