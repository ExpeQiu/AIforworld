import Link from "next/link";
import { subsystemHref, type PlatformSubsystem, type ProductPlatform } from "@/lib/platform-subsystems";
import { ProductFooter, ProductNav } from "./ProductChrome";

export function SubsystemDetail({
  platform,
  subsystem,
}: {
  platform: ProductPlatform;
  subsystem: PlatformSubsystem;
}) {
  const others = platform.subsystems.filter((item) => item.slug !== subsystem.slug);
  return (
    <div className={`product-site theme-${platform.theme}`}>
      <ProductNav name={`${platform.mark} ${subsystem.title}`} />
      <div className="product-container">
        <header className="landing-hero">
          <div>
            <p className="eyebrow">{platform.title}</p>
            <h1>{subsystem.title}</h1>
            <p className="hero-description">{subsystem.summary}</p>
            <div className="hero-actions">
              <Link className="product-button" href={`/${platform.slug}`}>返回平台 <span>↖</span></Link>
            </div>
          </div>
          <div className="hero-aside">
            <p>{platform.title}的子系统。</p>
            <span className="status-label">子系统</span>
          </div>
        </header>
        <section className="product-story">
          <div>
            <p className="eyebrow">IN THE PLATFORM</p>
            <h2>在平台中的位置</h2>
          </div>
          <div>
            <p>{subsystem.duty}</p>
            <h3>不在这里做</h3>
            <p>{subsystem.outside}</p>
            {subsystem.extraHref && subsystem.extraLabel ? (
              <p><a href={subsystem.extraHref}>{subsystem.extraLabel} ↗</a></p>
            ) : null}
          </div>
        </section>
        <section className="product-resources">
          <div>
            <p className="eyebrow">OTHER SUBSYSTEMS</p>
            <h2>{others.length === 2 ? "另外两个子系统" : "其他子系统"}</h2>
          </div>
          <div className="resource-list">
            {others.map((item) => (
              <Link key={item.slug} href={subsystemHref(platform.slug, item.slug)}>
                <span>子系统</span>
                <strong>{item.title}</strong>
                <span>→</span>
              </Link>
            ))}
            <Link href={`/${platform.slug}`}>
              <span>平台</span>
              <strong>{platform.title}</strong>
              <span>←</span>
            </Link>
          </div>
        </section>
        <ProductFooter />
      </div>
    </div>
  );
}
