import type { Metadata } from "next";
import { listBoards, listProducts, listSkillNodes } from "@/lib/timeline";
import { SkillAtlas } from "@/components/SkillAtlas";
import type { MatrixSkill } from "@/lib/skill-matrix";

export const metadata: Metadata = {
  title: "技能图谱",
  description: "支撑企业 AI 解决方案的六项能力：判断、产品、交付、分发、系统、经营。",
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
        以业务判断和产品设计明确问题，通过自研交付与系统集成落实方案，再以应用推广和持续经营推动使用与迭代。六项能力共同支撑企业 AI 解决方案。矩阵展示关联项目数量，不代表能力评分；产品标签不随板块筛选变化。
      </p>
      <div className="mt-10">
        <SkillAtlas skills={skills} boards={boards} products={products} />
      </div>
    </div>
  );
}
