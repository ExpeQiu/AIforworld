"use client";
import { useState } from "react";
import { resumeHref } from "@/lib/origins";
import type { DemoCopy, DemoLink } from "@/lib/product-page";

type Reference = { label: string; href: string };

function hrefOf(link: DemoLink) {
  if (link.resumePath) return resumeHref(link.resumePath);
  return link.href || "#";
}

function EntryLinks({ links }: { links?: DemoLink[] }) {
  if (!links?.length) return null;
  return (
    <div className="knowledge-links">
      {links.map((link) => (
        <a key={hrefOf(link)} href={hrefOf(link)}>
          {link.label}
          <span>↗</span>
        </a>
      ))}
    </div>
  );
}

export function ProductDemo({
  slug,
  demo,
  references,
}: {
  slug: string;
  demo: DemoCopy;
  references: Reference[];
}) {
  const [selected, setSelected] = useState(0);
  const options =
    demo.kind === "writing"
      ? demo.chapters.map((item) => item.name)
      : demo.kind === "knowledge"
        ? demo.topics.map((item) => item.name)
        : demo.kind === "skills"
          ? demo.tasks.map((item) => item.name)
          : demo.questions.map((item) => item.prompt);
  const index = Math.min(selected, Math.max(options.length - 1, 0));
  return (
    <section className={`product-demo demo-${slug}`} id="explore" aria-label="产品交互示例">
      <div className="demo-toolbar">
        <span>{demo.kind === "knowledge" ? "主题导航" : "交互示例 · 非实时运行"}</span>
        <span aria-hidden="true">↗</span>
      </div>
      <div className="demo-selectors" aria-label="选择示例">
        {options.map((option, i) => (
          <button type="button" key={option} aria-pressed={index === i} onClick={() => setSelected(i)}>
            {demo.kind === "writing" && <span>0{i + 1} / </span>}
            {option}
          </button>
        ))}
      </div>
      <div className="demo-content" aria-live="polite">
        {demo.kind === "writing" && (
          <div className="writing-workspace">
            <aside>
              <span className="eyebrow">MANUSCRIPT</span>
              <p>{demo.manuscriptTitle}</p>
              <small>{demo.manuscriptNote}</small>
              <div className="paper-lines" aria-hidden="true" />
            </aside>
            <article key={index}>
              <span className="eyebrow">章节工作流 / {demo.chapters[index].name}</span>
              <h3>{demo.chapters[index].title}</h3>
              <p>{demo.chapters[index].text}</p>
              <p className="demo-prose">{demo.chapters[index].detail}</p>
              <EntryLinks links={demo.chapters[index].links} />
              <span className="demo-caption">示意文本 · 用于说明章节推进方式</span>
            </article>
          </div>
        )}
        {demo.kind === "knowledge" && (
          <article className="knowledge-explorer">
            <span className="eyebrow">{demo.topics[index].label}</span>
            <h3>{demo.topics[index].title}</h3>
            <p>{demo.topics[index].text}</p>
            <div className="knowledge-links">
              {(demo.topics[index].useReferences ? references : (demo.topics[index].links || []).map((link) => ({ label: link.label, href: hrefOf(link) }))).map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label}
                  <span>↗</span>
                </a>
              ))}
            </div>
            <span className="demo-caption">从主题出发，继续探索相关内容。</span>
          </article>
        )}
        {demo.kind === "skills" && (
          <div className="skill-run">
            <div className="task-input">
              <span className="eyebrow">TASK / {demo.tasks[index].code}</span>
              <h3>{demo.tasks[index].title}</h3>
            </div>
            <ol>
              {demo.tasks[index].steps.map((step, stepIndex) => (
                <li key={step.title}>
                  <span>0{stepIndex + 1}</span>
                  <div>
                    <strong>{step.title}</strong>
                    <p>{step.text}</p>
                  </div>
                  <span aria-hidden="true">↓</span>
                </li>
              ))}
            </ol>
            <EntryLinks links={demo.tasks[index].links} />
            <span className="demo-caption">编排流程示意 · 不代表已执行任务</span>
          </div>
        )}
        {demo.kind === "cockpit" && (
          <div className="answer-layout">
            <article>
              <span className="eyebrow">QUESTION / 0{index + 1}</span>
              <h3>{demo.questions[index].prompt}</h3>
              <div className="answer-text">
                <span className="answer-mark" aria-hidden="true">
                  C
                </span>
                <div>
                  <strong>从场景进入知识</strong>
                  <p>{demo.questions[index].answer}</p>
                  <small>预设产品说明示例，非实时检索回答。</small>
                </div>
              </div>
            </article>
            <aside>
              <span className="eyebrow">页面入口</span>
              <EntryLinks links={demo.links} />
              {references.map((link) => (
                <a key={link.href} href={link.href}>
                  {link.label} ↗
                </a>
              ))}
              <p>参考入口来自现有产品资料；此示例未执行来源检索。</p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
