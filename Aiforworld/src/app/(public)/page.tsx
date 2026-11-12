import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, AudioLines, BookOpen, Braces, Compass, Layers3, Network, Route } from "lucide-react";
import { AgentNetwork } from "@/components/web/AgentNetwork";
import { getProductsHref, getResumeOrigin, getSiteSettings } from "@/lib/site";
import "./home.css";

export const revalidate = 60;

export default async function HomePage() {
  const site = await getSiteSettings();
  const showTopics = site.hubSections.some((section) => section.group === "hub" && section.visible);
  const resume = getResumeOrigin();
  const featured = showTopics
    ? [
        {
          href: getProductsHref(),
          title: "做出好产品",
          subtitle: "把 AI 做成可以上手的工具",
          summary: "从跨设备调度和本机执行，到企业内容生产与多站点分发，按手头的任务进入对应产品。",
        },
        {
          href: `${resume}/boards/ai-product`,
          title: "企业如何AI转型",
          subtitle: "从业务问题到可复用的平台能力",
          summary: "",
        },
        {
          href: `${resume}/boards/auto`,
          title: "定制化你的汽车",
          subtitle: "经销商运营、座舱、智驾与新能源安全",
          summary: "",
        },
        {
          href: `${resume}/boards/strategy`,
          title: "用户运营与增长",
          subtitle: "客户运营、增长与战略落地",
          summary: "",
        },
      ]
    : [];
  const wikiDetails: Record<string, { eyebrow: string; tags: string[]; icon: typeof Braces; className: string }> = {
    "ai-wiki": { eyebrow: "INTELLIGENCE", tags: ["基础概念", "产品选型", "工程实践"], icon: Braces, className: "af-world-ai" },
    "autocar-wiki": { eyebrow: "MOBILITY", tags: ["智能驾驶", "智能座舱", "物理 AI"], icon: Route, className: "af-world-auto" },
    "fanc-wiki": { eyebrow: "系统与组织", tags: ["宏观环境", "产业变化", "资源配置"], icon: AudioLines, className: "af-world-finance" },
  };
  const paths = [
    { href: "/articles", icon: Layers3, title: "阅读系列长文", description: "从 Personal Agent 等能力 IP 出发，按系列深入。", label: "内容" },
    { href: "/map", icon: Compass, title: "找到你的坐标", description: "沿知识地图探索，让好奇心带你走得更远。", label: "知识地图" },
    { href: "/media", icon: BookOpen, title: "把想法变成作品", description: "浏览素材与文档，为下一次创作积累灵感。", label: "创意中心" },
  ];
  return (
    <div className="af-home">
      <section className="af-hero" aria-labelledby="home-title">
        <div className="af-shell af-hero-grid">
          <div className="af-hero-copy">
            <p className="af-eyebrow af-hero-eyebrow"><span className="af-status-dot" /> AIFORWORLD · OPEN KNOWLEDGE SPACE</p>
            <h1 id="home-title">{site.slogan}<span>让知识，连接世界。</span></h1>
            <p className="af-hero-description">在技术、出行与经济的交汇处，<br className="af-desktop-break" />理解变化，连接新知，探索 AI 时代的更多可能。</p>
            <div className="af-hero-footnote"><span className="af-tiny-orbit" aria-hidden="true" /><span>跨越领域的边界，让每一个想法都有回响。</span></div>
          </div>
          <AgentNetwork />
        </div>
        <div className="af-shell af-hero-baseline">
          <span>EXPLORE THE CONNECTIONS</span>
          <div><span>人工智能</span><i /><span>智能出行</span><i /><span>系统与组织</span></div>
          <a href="#knowledge-worlds">向下探索 <ArrowDown size={13} /></a>
        </div>
      </section>

      <section id="knowledge-worlds" className="af-worlds af-shell" aria-labelledby="worlds-title">
        <div className="af-section-heading">
          <div><p className="af-eyebrow"><span>01 /</span> CONNECTED WORLDS</p><h2 id="worlds-title">三个领域，无限连接。</h2></div>
          <p className="af-section-description">从一个问题出发，走进一片知识的世界。<br />在不同领域之间，发现新的理解与启发。</p>
        </div>
        <div className="af-world-grid">
          {site.wikiLinks.map((wiki, index) => {
            const detail = wikiDetails[wiki.key];
            const Icon = detail?.icon ?? Network;
            return (
              <a key={wiki.key} href={wiki.href} target="_blank" rel="noopener noreferrer" className={`af-world-card ${detail?.className ?? ""}`} aria-label={`探索 ${wiki.label}（新窗口）`}>
                <div className="af-world-card-top"><span>{detail?.eyebrow ?? "KNOWLEDGE"}</span><ArrowUpRight size={21} /></div>
                <div className="af-world-art" aria-hidden="true"><div className="af-world-art-ring" /><div className="af-world-art-ring af-world-art-ring-two" /><Icon size={52} strokeWidth={1} /><span>0{index + 1}</span></div>
                <h3>{wiki.label}</h3><p>{wiki.summary}</p>
                {detail && <div className="af-world-tags">{detail.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>}
                <div className="af-world-link">进入 wiki <ArrowRight size={16} /></div>
              </a>
            );
          })}
        </div>
      </section>

      {featured.length > 0 && <section className="af-topics af-shell" aria-labelledby="topics-title">
        <div className="af-section-heading">
          <div><p className="af-eyebrow"><span>02 /</span> IDEAS WORTH EXPLORING</p><h2 id="topics-title">沿着好奇心，继续深入。</h2></div>
          <Link href="/hub" className="af-text-link">探索全部主题 <ArrowUpRight size={18} /></Link>
        </div>
        <div className="af-topic-layout">
          <a href={featured[0].href} target="_blank" rel="noopener noreferrer" className="af-featured-topic">
            <div className="af-featured-art" aria-hidden="true">
              <svg viewBox="0 0 600 270" fill="none"><g stroke="currentColor" strokeWidth=".8"><path d="M-20 215 140 120 300 170 460 70 620 140M-20 80 140 120 300 45 460 70 620-20M140 120 140 270M300 45v225M460 70v200" opacity=".3" />{[[140,120],[300,170],[300,45],[460,70]].map(([x,y],index)=><g key={index}><circle cx={x} cy={y} r="32" fill="#172322" /><circle cx={x} cy={y} r="23" opacity=".4" /><circle cx={x} cy={y} r="5" fill="currentColor" stroke="none" /></g>)}</g><text x="175" y="118" fill="currentColor" fontSize="11" letterSpacing="2">THINK</text><text x="335" y="168" fill="currentColor" fontSize="11" letterSpacing="2">CONNECT</text><text x="495" y="68" fill="currentColor" fontSize="11" letterSpacing="2">CREATE</text></svg>
              <span className="af-featured-label">IN FOCUS / 主题精选</span>
            </div>
            <div className="af-featured-content"><p>{featured[0].subtitle}</p><h3>{featured[0].title}<ArrowUpRight size={26} /></h3><div>{featured[0].summary}</div></div>
          </a>
          <div className="af-topic-list">
            {featured.slice(1).map((topic, index) => <a key={topic.href} href={topic.href} target="_blank" rel="noopener noreferrer" className="af-topic-row"><span className="af-topic-number">0{index + 2}</span><div><h3>{topic.title}</h3><p>{topic.subtitle}</p></div><ArrowUpRight size={20} /></a>)}
            <Link href="/techIP" className="af-topic-more"><span>从理解到实践，探索<span className="af-inline-strong">能力 IP</span></span><ArrowRight size={17} /></Link>
          </div>
        </div>
      </section>}

      <section className="af-paths" aria-labelledby="paths-title"><div className="af-shell">
        <div className="af-paths-intro"><p className="af-eyebrow"><span>{featured.length ? "03" : "02"} /</span> FIND YOUR OWN PATH</p><h2 id="paths-title">每一种好奇，<br />都有一条探索的路。</h2><span className="af-paths-asterisk" aria-hidden="true">✳</span></div>
        <div className="af-path-grid">{paths.map((path) => <Link key={path.href} href={path.href} className="af-path-card"><path.icon size={24} strokeWidth={1.5} /><h3>{path.title}</h3><p>{path.description}</p><span>{path.label}<ArrowUpRight size={18} /></span></Link>)}</div>
      </div></section>
    </div>
  );
}
