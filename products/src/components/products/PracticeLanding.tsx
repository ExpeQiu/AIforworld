import Link from "next/link";
import type { ProductNode } from "@/lib/catalog";
import { resumeHref } from "@/lib/origins";
import type { PracticePage } from "@/lib/product-page";
import { ProductNav, ProductFooter } from "./ProductChrome";
import { PracticeJourney } from "./PracticeJourney";

export function PracticeLanding({ node, design }: { node: ProductNode; design: PracticePage; }) {
  const { product, projects, related } = node;
  return (
    <div className={`product-site theme-${design.theme}`}>
      <ProductNav name={`${design.mark} ${product.title}`} />
      <div className="product-container">
        <header className="practice-hero">
          <div>
            <p className="eyebrow">{design.category}</p>
            <h1>{design.headline}</h1>
            <p className="hero-description">{design.description}</p>
            <div className="hero-actions">
              <a href="#journey" className="product-button">探索业务流程 <span>↘</span>
              </a>
              <a href="#contribution">了解我的工作</a>
            </div>
          </div>
          <aside className="practice-profile">
            <span className="status-label">参与建设与实施</span>
            <dl>
              <div>
                <dt>产品 / 方案</dt>
                <dd>{product.vendor}</dd>
              </div>
              <div>
                <dt>实践时间</dt>
                <dd>{product.period}</dd>
              </div>
              <div>
                <dt>我的角色</dt>
                <dd>{product.role}</dd>
              </div>
              <div>
                <dt>面向团队</dt>
                <dd>{product.audience}</dd>
              </div>
            </dl>
            <p>本页介绍个人参与的业务实践，非厂商官网或产品销售页面。</p>
          </aside>
        </header>
        <nav className="section-nav" aria-label="页面章节">
          <a href="#journey">业务流程</a>
          <a href="#contribution">职责与范围</a>{projects.length > 0 && <a href="#cases">相关案例</a>}<a href="#connections">系统衔接</a>
        </nav>
        <section className="journey-section" id="journey">
          <div className="section-heading">
            <p className="eyebrow">BUSINESS IN MOTION</p>
            <h2>{design.journey}</h2>
            <p>{design.context}</p>
          </div>
          <PracticeJourney key={product.slug} steps={design.steps} name={product.title} />
        </section>
        <section className="product-story" id="contribution">
          <div>
            <p className="eyebrow">MY CONTRIBUTION</p>
            <h2>把业务要求，落实到系统协同。</h2>
          </div>
          <div>
            <h3>我负责的工作</h3>
            <p>{product.contribution}</p>
            <h3>实践范围</h3>
            <p>{product.boundary}</p>
            <div className="module-tags">{product.modules.map(module => <span key={module}>{module}</span>)}</div>
          </div>
        </section>
        {projects.length > 0 && <section className="practice-cases" id="cases">
          <div className="section-heading">
            <p className="eyebrow">FIELD NOTES</p>
            <h2>从具体案例继续了解</h2>
            <p>记录业务背景、个人职责与交付过程。</p>
          </div>
          <div className="case-list">{projects.map((project, index) => <a key={project.slug} href={resumeHref(`/projects/${project.slug}`)}>
            <span className="eyebrow">0{index + 1} / {project.period}</span>
            <h3>{project.title} <span>↗</span>
            </h3>
            <p>{project.summary}</p>
            <span className="case-link">阅读实践记录 →</span>
          </a>)}</div>
        </section>}
        <section className="product-resources" id="connections">
          <div>
            <p className="eyebrow">CONNECTED SYSTEMS</p>
            <h2>看清系统之间的分工</h2>
            <p className="section-description">触达、销售与交付，在不同环节接续。</p>
          </div>
          <div className="resource-list">{related.map(item => <Link key={item.slug} href={`/${item.slug}`}>
            <span>关联实践</span>
            <strong>{item.title}</strong>
            <span>→</span>
          </Link>)}<Link href="/">
              <span>产品目录</span>
              <strong>探索自研产品与企业实践</strong>
              <span>→</span>
            </Link>
          </div>
        </section>
        <ProductFooter practice />
      </div>
    </div>
  );
}
