import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getBoardWithProjects, groupProjectsByDomain, listBoards, projectsListedOnBoard } from "@/lib/timeline";
import { renderMarkdown } from "@/lib/markdown";
import { boardPresentations } from "@/lib/board-presentation";
import { productPublicHref } from "@/lib/product-origin";
import { SectionHero, SectionShell } from "@/components/sections/SectionShell";
import { ProjectRows } from "@/components/sections/ProjectRows";
export function generateStaticParams() { return listBoards().map(board => ({ slug: board.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const board = getBoardWithProjects(slug);
  if (!board) return { title: "领域" };
  return { title: board.title, description: boardPresentations[slug]?.description ?? board.summary, alternates: { canonical: `/boards/${slug}` } };
}
export default async function BoardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const board = getBoardWithProjects(slug);
  if (!board) notFound();
  const presentation = boardPresentations[slug];
  const listed = projectsListedOnBoard(board, board.projects);
  const groups = groupProjectsByDomain(board, listed.filter(project => project.home));
  const subskills = listed.filter(project => !project.home);
  const products = [...new Map(listed.flatMap(project => project.resolvedProducts).map(product => [product.slug, product])).values()];
  return <SectionShell active={`/boards/${slug}`} theme={slug}>
    <SectionHero label={presentation?.label ?? "EXPLORATION / 领域"} title={presentation?.title ?? board.title} description={presentation?.description ?? board.summary} aside={<><span className="section-eyebrow">A QUESTION TO START WITH</span><p>{presentation?.question ?? "从具体问题出发，理解不同实践之间的联系。"}</p><a href="#domain-work">查看领域实践 ↓</a></>} />
    {presentation && <ol className="domain-path" aria-label="领域阅读路径">{presentation.path.map((item, index) => <li key={item}><span>0{index + 1}</span><strong>{item}</strong><span aria-hidden="true">{index < presentation.path.length - 1 ? "→" : "↗"}</span></li>)}</ol>}
    <nav className="section-jumps" aria-label="领域章节导航">{groups.map(group => <a key={group.domain.key} href={`#domain-${group.domain.key}`}>{group.domain.name}<span>{group.projects.length}</span></a>)}{subskills.length > 0 && <a href="#supporting-practice">专题实践<span>{subskills.length}</span></a>}<a href="#perspective">领域视角</a></nav>
    <div className="domain-layout" id="domain-work"><aside className="domain-sidebar"><p className="section-eyebrow">FIELD NOTES</p><h2>从案例中<br />理解我的工作。</h2><p>每项记录分别说明背景与个人工作范围。研究笔记和业务交付，以具体页面内容为准。</p><Link href="/timeline">查看经历背景 ↗</Link></aside><div className="domain-main">
      {groups.map(group => <section className="domain-group" key={group.domain.key} id={`domain-${group.domain.key}`}><div className="domain-group-title"><h2>{group.domain.name}</h2><span>{group.projects.length} 项记录</span></div><ProjectRows projects={[...group.projects].sort((a, b) => {
        const orderA = a.listOrder ?? Number.POSITIVE_INFINITY;
        const orderB = b.listOrder ?? Number.POSITIVE_INFINITY;
        if (orderA !== orderB) return orderA - orderB;
        return Number(b.highlight) - Number(a.highlight);
      })} /></section>)}
      {subskills.length > 0 && <section className="domain-group" id="supporting-practice"><div className="domain-group-title"><h2>专题实践</h2><span>{subskills.length} 项记录</span></div><ProjectRows projects={subskills} /></section>}
    </div></div>
    {board.body && <section className="domain-perspective" id="perspective"><div><p className="section-eyebrow">PERSPECTIVE</p><h2>关于这个领域</h2></div><div className="domain-perspective-body">{renderMarkdown(board.body)}</div></section>}
    {products.length > 0 && <section className="domain-products"><div><p className="section-eyebrow">PRODUCT CONNECTIONS</p><h2>继续探索相关产品</h2></div><div>{products.map(product => <a href={productPublicHref(product.slug)} key={product.slug}><span>{product.line === "self" ? "自研产品" : "企业实践"}</span><strong>{product.title}</strong><span>↗</span></a>)}</div></section>}
  </SectionShell>;
}
