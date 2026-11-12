import type { Metadata } from "next";
import Link from "next/link";
import { formatPeriod, getTimeline } from "@/lib/timeline";
import { SectionHero, SectionShell } from "@/components/sections/SectionShell";
import { ProjectRows } from "@/components/sections/ProjectRows";

function orderStageProjects<T extends { listOrder: number | null }>(projects: T[]) {
  if (!projects.length || projects.some((project) => project.listOrder == null)) return projects;
  return [...projects].sort((a, b) => (a.listOrder ?? 0) - (b.listOrder ?? 0));
}
export const metadata: Metadata = {
  title: "经历", description: "从汽车行业与数字化实践，到 AI 产品自研与平台能力建设。", alternates: { canonical: "/timeline" },
};
export default function TimelinePage() {
  const employment = getTimeline().filter(stage => stage.period_end !== "非任职")
    .map(stage => ({ ...stage, projects: orderStageProjects(stage.projects.filter(project => project.home && project.timeline)) }));
  return <SectionShell active="/timeline" theme="timeline">
    <SectionHero label="EXPERIENCE / 经历" title={"从行业现场，\n走向 AI 产品实践。"} description="沿着业务、数字化与 AI 的路径，理解每一段经历中的问题、角色与具体工作。" aside={<><span className="section-eyebrow">READ THE JOURNEY</span><p>从最近的实践向前回看。每个阶段连接对应项目，帮助理解能力如何积累。</p><a href="#career">浏览经历 ↓</a></>} />
    <nav className="section-jumps" aria-label="经历阶段导航">{employment.map(stage => <a key={stage.slug} href={`#stage-${stage.slug}`}>{stage.org || stage.title}</a>)}</nav>
    <ol className="career-sections" id="career">{employment.map((stage, index) => <li key={stage.slug} id={`stage-${stage.slug}`}>
      <div className="career-date"><span className="career-number">{String(index + 1).padStart(2, "0")}</span><p>{formatPeriod(stage.period_start, stage.period_end)}</p><span>{stage.org}</span></div>
      <div className="career-body"><p className="section-eyebrow">{stage.role}</p><h2><Link href={`/stages/${stage.slug}`}>{stage.title} ↗</Link></h2>{stage.body && <p className="career-intro">{stage.body}</p>}
        {stage.projects.length > 0 && <details className="career-details" open={index === 0}><summary>相关实践 · {stage.projects.length} 项<span>展开 / 收起</span></summary><ProjectRows projects={stage.projects} /></details>}
        <Link className="section-text-link" href={`/stages/${stage.slug}`}>了解阶段背景 →</Link>
      </div>
    </li>)}</ol>
  </SectionShell>;
}
