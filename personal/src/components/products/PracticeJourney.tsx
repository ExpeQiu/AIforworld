"use client";
import { useState } from "react";
import type { PracticeStep } from "@/lib/product-practices";

export function PracticeJourney({ steps, name }: { steps: PracticeStep[]; name: string; }) {
  const [active, setActive] = useState(0);
  const step = steps[active];
  return (
    <div className="practice-journey">
      <div className="journey-steps" aria-label={`${name}流程节点`}>
        {steps.map((item, index) => (
          <button type="button" key={item.title} aria-pressed={index === active} onClick={() => setActive(index)}>
            <span className="step-number">0{index + 1}</span>
            <strong>{item.title}</strong>
            <small>{item.owner}</small>
          </button>
        ))}
      </div>
      <div className="journey-detail" aria-live="polite">
        <div className="journey-context">
          <span className="eyebrow">SELECTED STAGE / 0{active + 1}</span>
          <h3>{step.title}</h3>
          <p>{step.action}</p>
        </div>
        <dl className="journey-flow">
          <div>
            <dt>从这里开始</dt>
            <dd>{step.input}</dd>
          </div>
          <div>
            <dt>向下一环节传递</dt>
            <dd>{step.output}</dd>
          </div>
        </dl>
        <div className="journey-check">
          <span className="eyebrow">验收关注点</span>
          <p>{step.check}</p>
        </div>
      </div>
      <p className="journey-caption">业务流程示意 · 根据现有实践资料整理，不是运行中的业务系统或真实客户数据。</p>
    </div>
  );
}
