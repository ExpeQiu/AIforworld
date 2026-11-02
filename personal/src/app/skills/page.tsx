import type { Metadata } from "next";
import Link from "next/link";
import { SectionHero, SectionShell } from "@/components/sections/SectionShell";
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
    <SectionShell active="/skills" theme="skills">
      <SectionHero label="CAPABILITIES / 技能" title={"能力，落在具体工作里。"} description="以判断明确问题，以产品与交付落实方案，再通过分发、系统与经营推动使用、复用和迭代。" aside={<><span className="section-eyebrow">FROM SKILLS TO PRACTICE</span><p>先了解六项能力，再按领域查看相关项目。数量用于浏览内容，不代表能力评分。</p><a href="#atlas">探索项目关系 ↓</a></>} />
      <div className="capability-index">{nodes.map((node, index) => <Link href={`/skills/${node.skill.slug}`} key={node.skill.slug}><span className="section-eyebrow">0{index + 1}</span><h2>{node.skill.title}<span>↗</span></h2><p>{node.skill.summary}</p><small>查看能力与相关实践 →</small></Link>)}</div>
      <section className="atlas-section" id="atlas"><div className="section-heading-block"><p className="section-eyebrow">EXPLORE CONNECTIONS</p><h2>从一个领域，找到相关实践。</h2><p>选择技能、领域或矩阵交叉点筛选项目；产品关联保持完整，便于继续了解产品。</p></div><SkillAtlas skills={skills} boards={boards} products={products} /></section>
    </SectionShell>
  );
}
