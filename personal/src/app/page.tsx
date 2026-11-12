import Image from "next/image";
import Link from "next/link";
import { formatPeriod, getProfile, getTimeline, listBoardsWithProjects, listFeaturedProjects, listSkillNodes } from "@/lib/timeline";
import { showcases } from "@/lib/product-showcase";
import { productPublicHref } from "@/lib/product-origin";
import "./home.css";

const problems = [
  { number: "01", title: "AI 能从哪里进入业务？", text: "从真实场景与使用者出发，判断问题、数据条件与实施边界。", href: "/skills/judgment", link: "业务判断" },
  { number: "02", title: "怎样把想法做成产品？", text: "连接知识、模型与工作流程，让方案有明确的使用路径。", href: "/skills/product", link: "产品设计" },
  { number: "03", title: "如何接入已有系统？", text: "梳理业务流转与系统分工，把构建、验证和协同连起来。", href: "/skills/delivery", link: "交付实践" },
];

export default function HomePage() {
  const profile = getProfile();
  const featured = listFeaturedProjects(3);
  const skills = listSkillNodes();
  const boards = listBoardsWithProjects();
  const stages = getTimeline().filter(stage => stage.period_end !== "非任职").slice(0, 3);
  return (
    <div className="personal-home">
      <a className="home-skip" href="#home-main">跳至主要内容</a>
      <header className="home-header">
        <Link href="/" className="home-wordmark" aria-label="Qbin主页">qiubin<span>Qbin</span></Link>
        <nav aria-label="主页导航"><a href="#work">产品</a><a href="#featured-cases">案例</a><Link href="/skills">能力</Link><Link href="/timeline">关于我</Link></nav>
      </header>
      <div className="home-content" id="home-main">
        <section className="home-hero" aria-labelledby="home-title">
          <div className="home-hero-copy">
            <p className="home-eyebrow">AI SOLUTIONS · PRODUCT BUILDER</p>
            <h1 id="home-title">理解业务，<br />把 AI 做进<span>真实世界。</span></h1>
            <p className="home-introduction">我是{profile.name}，{profile.headline}。</p>
            <div className="home-actions"><a className="home-primary" href="#work">探索我的产品 <span>↗</span></a><a className="home-text-link" href="#featured-cases">查看代表案例 →</a></div>
            <p className="home-hero-footnote">从业务诊断，到产品构建，再到系统协同。</p>
          </div>
          <figure className="home-portrait">
            <div className="portrait-label"><span>THE PERSON BEHIND THE WORK</span><span>↗</span></div>
            <Image src="/portrait.webp" alt={`${profile.name}的个人肖像`} width={469} height={469} priority sizes="(max-width: 760px) 75vw, 340px" />
            <figcaption><strong>{profile.name}</strong><span>行业理解 × AI 全链路实践</span></figcaption>
          </figure>
        </section>
        <section className="home-problems" aria-label="从业务问题开始">
          {problems.map(problem => <Link href={problem.href} key={problem.number}><span className="home-eyebrow">{problem.number} / {problem.link}</span><h2>{problem.title}</h2><p>{problem.text}</p><span className="problem-arrow" aria-hidden="true">↗</span></Link>)}
        </section>
        <section className="home-work" id="work">
          <div className="home-section-heading"><div><p className="home-eyebrow">SELECTED PRODUCTS / 自研产品</p><h2>想法的另一种形态。</h2></div><a className="home-text-link" href={productPublicHref()}>进入产品展厅 ↗</a></div>
          <p className="home-section-intro">围绕创作、知识与能力复用，探索工具怎样进入实际工作。</p>
          <div className="home-product-grid">
            {Object.entries(showcases).map(([slug, product], index) => <a href={productPublicHref(slug)} className={`home-product home-product-${product.theme}`} key={slug}>
              <div className="home-product-top"><span className="home-eyebrow">0{index + 1} / {product.category}</span><span aria-hidden="true">↗</span></div>
              <div className="home-product-art" aria-hidden="true">
                {slug === "writing-agent" ? <div className="home-manuscript"><span>从一页空白开始</span><strong>构思。起草。<br /><em>再向前一步。</em></strong><div className="manuscript-rule" /><small>01 规划　 /　02 起草　 /　03 修订</small></div>
                  : slug === "knowledge-space" ? <div className="home-knowledge"><span>IDEAS ARE CONNECTED.</span><strong>知识<br /><i>生长于连接。</i></strong><small>整理 → 发现 → 理解 → 实践</small></div>
                  : slug === "skill-platform" ? <div className="home-skill-art"><span>CAPABILITIES, CONNECTED.</span><strong>Router <b>→</b> Loader <b>→</b> Executor</strong><small>发现能力 / 装载上下文 / 推进任务</small></div>
                  : <div className="home-cockpit-art"><span>一个问题，一条理解的路径。</span><strong>问有所据。</strong><small>场景问题 → 领域知识 → 参考来源</small></div>}
              </div>
              <div className="home-product-description"><h3>{product.name}</h3><p>{product.description}</p><span>{slug === "knowledge-space" ? "主题探索" : "交互示例"} <span aria-hidden="true">→</span></span></div>
            </a>)}
          </div>
        </section>
        {featured.length > 0 && <section className="home-cases" id="featured-cases">
          <div className="home-section-heading"><div><p className="home-eyebrow">SELECTED EXPERIENCE / 代表案例</p><h2>走进具体的业务现场。</h2></div><Link href="/timeline" className="home-text-link">浏览完整经历 ↗</Link></div>
          <div className="home-case-list">{featured.map((project, index) => <article key={project.slug}>
            <div className="case-index"><span>0{index + 1}</span><small>{project.period}</small></div>
            <div className="home-case-summary"><h3><Link href={`/projects/${project.slug}`}>{project.title} <span aria-hidden="true">↗</span></Link></h3><p>{project.summary || project.outcome}</p>{project.contributionRole && <p className="case-responsibility">我的工作 / {project.contributionRole}</p>}</div>
            <div className="home-case-deliverables">{project.deliverables.length > 0 && <><span className="home-eyebrow">主要交付</span><ul>{project.deliverables.slice(0, 2).map(item => <li key={item}>{item}</li>)}</ul></>}<Link href={`/projects/${project.slug}`}>阅读案例 →</Link></div>
          </article>)}</div>
        </section>}
        <section className="home-method" id="approach">
          <div className="home-section-heading"><div><p className="home-eyebrow">HOW I WORK / 工作方法</p><h2>连接问题、产品与交付。</h2></div><Link href="/skills" className="home-text-link">查看能力与实践 ↗</Link></div>
          <div className="home-skills">{skills.map((node, index) => <Link href={`/skills/${node.skill.slug}`} key={node.skill.slug}><span className="home-eyebrow">0{index + 1}</span><h3>{node.skill.title}<span aria-hidden="true">↗</span></h3><p>{node.skill.summary}</p></Link>)}</div>
        </section>
        <section className="home-about" id="about">
          <div><p className="home-eyebrow">BEHIND THE WORK / 关于我</p><h2>从行业里来，<br />在实践中向前。</h2>{profile.body && <p className="home-biography">{profile.body}</p>}<Link href="/timeline" className="home-text-link">了解完整经历 ↗</Link></div>
          <div className="home-career"><span className="home-eyebrow">近期阶段</span>{stages.map(stage => <Link href={`/stages/${stage.slug}`} key={stage.slug}><time>{formatPeriod(stage.period_start, stage.period_end)}</time><h3>{stage.title}<span aria-hidden="true">↗</span></h3></Link>)}</div>
        </section>
        <section className="home-domains" aria-label="领域入口"><p className="home-eyebrow">持续探索的领域</p><div>{boards.map(board => <Link href={`/boards/${board.slug}`} key={board.slug}>{board.title} ↗</Link>)}</div></section>
        <footer className="home-footer"><Link href="/" className="home-wordmark">qiubin<span>Qbin</span></Link><p>以行业理解连接技术，以产品实践回应问题。</p><a href={productPublicHref()}>继续探索产品 ↗</a></footer>
      </div>
    </div>
  );
}
