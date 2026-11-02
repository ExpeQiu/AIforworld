"use client";
import { useState } from "react";
import type { ShowcaseSlug } from "@/lib/product-showcase";
type Reference = { label: string; href: string; };
const chapters = [
  { name: "规划", title: "先找到文章的骨架", text: "主题：让知识成为可以积累的资产", detail: "01 为什么收藏不等于理解\n02 从记录到知识连接\n03 为知识建立持续更新的路径" },
  { name: "起草", title: "02 / 从记录到知识连接", text: "一条笔记的价值，不只在于保存了什么。", detail: "当它连接到一个问题、一段实践或另一个概念时，零散的信息就开始形成可以使用的知识。写作的过程，也是重新发现这些连接的过程。" },
  { name: "修订", title: "让抽象的观点落到具体场景", text: "原句：知识连接能够提高知识的价值。", detail: "修订：把一份座舱调研连接到用户问题、技术概念和设计决策，下次遇到相似任务时，就有了一条可以追溯的思考路径。" },
];
const topics = [
  { name: "AI 与创作", label: "IDEAS → PRACTICE", title: "从一个想法，到可交付的作品", text: "探索章节规划、Agent 编排与知识发布之间的连接。", links: [{ label: "写作 Agent", href: "/products/writing-agent" }, { label: "技能中台", href: "/products/skill-platform" }] },
  { name: "汽车与智能", label: "QUESTIONS → CONTEXT", title: "让领域问题找到知识入口", text: "从座舱场景进入概念，再回到具体的产品问题。", links: [{ label: "座舱知识助手", href: "/products/cockpit-assistant" }, { label: "汽车领域实践", href: "/boards/auto" }] },
  { name: "知识与传播", label: "CONTENT → CONNECTIONS", title: "让内容拥有清晰的来处与去向", text: "理解内容整理、分层发布和引用之间的关系。", links: [] },
];
export function ProductDemo({ slug, references }: { slug: ShowcaseSlug; references: Reference[]; }) {
  const [selected, setSelected] = useState(0);
  const options = slug === "writing-agent" ? chapters.map(x => x.name) : slug === "knowledge-space" ? topics.map(x => x.name) : slug === "skill-platform" ? ["长文写作", "知识问答"] : ["它能帮助我做什么？", "如何继续了解座舱概念？"];
  return <section className={`product-demo demo-${slug}`} id="explore" aria-label="产品交互示例">
    <div className="demo-toolbar">
      <span>{slug === "knowledge-space" ? "主题导航" : "交互示例 · 非实时运行"}</span>
      <span aria-hidden="true">↗</span>
    </div>
    <div className="demo-selectors" aria-label="选择示例">{options.map((option, i) => <button type="button" key={option} aria-pressed={selected === i} onClick={() => setSelected(i)}>{slug === "writing-agent" && <span>0{i + 1} / </span>}{option}</button>)}</div>
    <div className="demo-content" aria-live="polite">
      {slug === "writing-agent" && <div className="writing-workspace">
        <aside>
          <span className="eyebrow">MANUSCRIPT</span>
          <p>让知识成为资产</p>
          <small>一篇文章，三个创作阶段。</small>
          <div className="paper-lines" aria-hidden="true" />
        </aside>
        <article key={selected}>
          <span className="eyebrow">章节工作流 / {chapters[selected].name}</span>
          <h3>{chapters[selected].title}</h3>
          <p>{chapters[selected].text}</p>
          <p className="demo-prose">{chapters[selected].detail}</p>
          <span className="demo-caption">示意文本 · 用于说明章节推进方式</span>
        </article>
      </div>}
      {slug === "knowledge-space" && <article className="knowledge-explorer">
        <span className="eyebrow">{topics[selected].label}</span>
        <h3>{topics[selected].title}</h3>
        <p>{topics[selected].text}</p>
        <div className="knowledge-links">{(selected === 2 ? references : topics[selected].links).map(link => <a key={link.href} href={link.href}>{link.label}<span>↗</span>
        </a>)}</div>
        <span className="demo-caption">从主题出发，继续探索相关内容。</span>
      </article>}
      {slug === "skill-platform" && <div className="skill-run">
        <div className="task-input">
          <span className="eyebrow">TASK / {selected === 0 ? "WRITING" : "RETRIEVAL"}</span>
          <h3>{selected === 0 ? "写一篇结构完整的长文" : "查找一个座舱问题的知识依据"}</h3>
        </div>
        <ol>{[["01", "Router", selected === 0 ? "选择章节规划与修订能力" : "选择领域检索与场景转述能力"], ["02", "Loader", selected === 0 ? "装载写作目标、章节与上下文" : "装载问题背景与知识范围"], ["03", "Executor", selected === 0 ? "按章节推进，回看后继续修订" : "整理回答，保留参考来源"]].map(([num, title, text]) => <li key={title}>
          <span>{num}</span>
          <div>
            <strong>{title}</strong>
            <p>{text}</p>
          </div>
          <span aria-hidden="true">↓</span>
        </li>)}</ol>
        <span className="demo-caption">编排流程示意 · 不代表已执行任务</span>
      </div>}
      {slug === "cockpit-assistant" && <div className="answer-layout">
        <article>
          <span className="eyebrow">QUESTION / 0{selected + 1}</span>
          <h3>{options[selected]}</h3>
          <div className="answer-text">
            <span className="answer-mark" aria-hidden="true">C</span>
            <div>
              <strong>从场景进入知识</strong>
              <p>{selected === 0 ? "你可以从座舱产品工作中的概念问题出发，查找相关领域知识，再沿参考入口继续阅读。助手的范围是检索与转述。" : "先阅读智能座舱的概念说明，再结合具体场景判断适用范围。简短回答是入口，完整上下文需要回到原始资料。"}</p>
              <small>预设产品说明示例，非实时检索回答。</small>
            </div>
          </div>
        </article>
        <aside>
          <span className="eyebrow">继续阅读</span>{references.map(link => <a key={link.href} href={link.href}>{link.label} ↗</a>)}<p>参考入口来自现有产品资料；此示例未执行来源检索。</p>
        </aside>
      </div>}
    </div>
  </section>;
}
