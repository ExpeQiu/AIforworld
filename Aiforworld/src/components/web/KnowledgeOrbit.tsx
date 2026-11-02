"use client";

import { useId, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { CmsWikiLink } from "@/lib/cms-client";

const domains = [
  { key: "ai-wiki", label: "人工智能", short: "AI", caption: "理解智能的现在与未来", color: "#d2f59a", tags: ["Agent", "大模型", "知识工程"] },
  { key: "autocar-wiki", label: "智能出行", short: "MOBILITY", caption: "让数字智能走进物理世界", color: "#a5d5f5", tags: ["智能驾驶", "智能座舱", "Physical AI"] },
  { key: "fanc-wiki", label: "经济金融", short: "FINANCE", caption: "连接技术变革与经济脉络", color: "#e5c2f6", tags: ["宏观经济", "资产定价", "配置框架"] },
];

// A deterministic Fibonacci sphere keeps the illustration identical during SSR
// and hydration. It is a knowledge network, rather than a geographic map.
const points = Array.from({ length: 480 }, (_, i) => {
  const y = 1 - (i / 479) * 2;
  const radius = Math.sqrt(1 - y * y);
  const angle = Math.PI * (3 - Math.sqrt(5)) * i;
  const x = Math.cos(angle) * radius;
  const z = Math.sin(angle) * radius;
  return { x: 300 + x * 190, y: 278 + y * 190, opacity: (z + 1.3) / 3, size: z > 0 ? 1.5 : 0.8 };
});

export function KnowledgeOrbit({ wikiLinks }: { wikiLinks: CmsWikiLink[] }) {
  const [selected, setSelected] = useState(0);
  const gradientId = useId();
  const domain = domains[selected];
  const wiki = wikiLinks.find((item) => item.key === domain.key);

  return (
    <div className="af-orbit" style={{ "--orbit-color": domain.color } as React.CSSProperties}>
      <div className="af-orbit-coordinate" aria-hidden="true">AN OPEN KNOWLEDGE UNIVERSE<br /><span>IDEAS. CONNECTIONS. POSSIBILITIES.</span></div>
      <svg className="af-orbit-sphere" viewBox="0 0 600 560" fill="none" aria-hidden="true">
        <defs>
          <radialGradient id={gradientId}>
            <stop offset="0%" stopColor="currentColor" stopOpacity=".09" />
            <stop offset="75%" stopColor="currentColor" stopOpacity=".025" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="300" cy="278" r="260" fill={`url(#${gradientId})`} />
        <g stroke="currentColor" strokeWidth=".65">
          <circle cx="300" cy="278" r="190" opacity=".36" />
          {[58, 118, 163].map((radius) => <ellipse key={radius} cx="300" cy="278" rx={radius} ry="190" opacity=".2" transform="rotate(24 300 278)" />)}
          {[58, 118, 163].map((radius) => <ellipse key={radius} cx="300" cy="278" rx="190" ry={radius} opacity=".18" transform="rotate(24 300 278)" />)}
          <ellipse cx="300" cy="278" rx="266" ry="88" transform="rotate(-27 300 278)" opacity=".5" />
          <ellipse cx="300" cy="278" rx="243" ry="124" transform="rotate(42 300 278)" opacity=".2" strokeDasharray="3 7" />
          <path d="M81 87h16M89 79v16M506 451h16M514 443v16" opacity=".5" />
        </g>
        <g fill="currentColor">
          {points.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={point.size} opacity={point.opacity} />)}
        </g>
        <g stroke="currentColor" strokeWidth="1" opacity=".7">
          <path d="M161 180 300 122 444 232 370 404 171 344Z" strokeDasharray="3 5" />
          <path d="m161 180 209 224M300 122 171 344M444 232 171 344" opacity=".35" />
        </g>
        {[[161, 180], [300, 122], [444, 232], [370, 404], [171, 344]].map(([x, y], index) => (
          <g key={index} className="af-orbit-node" style={{ animationDelay: `${index * 0.7}s` }}>
            <circle cx={x} cy={y} r="10" fill="currentColor" opacity=".1" />
            <circle cx={x} cy={y} r="3.5" fill="currentColor" />
          </g>
        ))}
      </svg>
      <span className="af-orbit-label af-orbit-label-top" aria-hidden="true"><i /> KNOWLEDGE</span>
      <span className="af-orbit-label af-orbit-label-left" aria-hidden="true"><i /> HUMAN × AI</span>
      <div className="af-orbit-note" aria-live="polite" aria-atomic="true">
        <span className="af-orbit-note-index">0{selected + 1} / CONNECTED WORLDS</span>
        <div><strong>{domain.caption}</strong>{wiki && <a href={wiki.href} target="_blank" rel="noopener noreferrer" aria-label={`探索 ${wiki.label}（新窗口）`}><ArrowUpRight size={20} /></a>}</div>
        <p>{domain.tags.join("  /  ")}</p>
      </div>
      <div className="af-orbit-tabs" role="group" aria-label="切换知识领域">
        {domains.map((item, index) => (
          <button key={item.key} type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}>
            <i style={{ background: item.color }} /><span>{item.label}</span><span className="af-orbit-tab-short">{item.short}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
