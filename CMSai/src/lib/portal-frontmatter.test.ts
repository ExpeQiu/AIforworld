import { describe, expect, it } from "vitest";
import { buildPortalFrontmatter } from "@/lib/portal-frontmatter";
import { portalHref } from "@/lib/portal-defaults";

describe("buildPortalFrontmatter", () => {
  it("articles 保留 series/part/tech_ips/published_at", () => {
    const fm = buildPortalFrontmatter({
      title: "为什么需要 Personal Agent",
      slug: "why-personal-agent",
      collection: "articles",
      summary: "摘要",
      series: "personal-agent-os",
      part: 1,
      tech_ips: ["personal-agent"],
      published_at: "2026-09-04",
      order: 0,
    });
    expect(fm.series).toBe("personal-agent-os");
    expect(fm.part).toBe(1);
    expect(fm.tech_ips).toEqual(["personal-agent"]);
    expect(fm.published_at).toBe("2026-09-04");
  });

  it("articleSeries 写 tech_ips 且不写 series", () => {
    const fm = buildPortalFrontmatter({
      title: "Personal Agent OS",
      slug: "personal-agent-os",
      collection: "articleSeries",
      tech_ips: ["personal-agent"],
      order: 1,
    });
    expect(fm.tech_ips).toEqual(["personal-agent"]);
    expect(fm.series).toBeUndefined();
  });
});

describe("portalHref", () => {
  it("映射门户路由", () => {
    expect(portalHref("hub", "agent-systems")).toBe("/hub/agent-systems");
    expect(portalHref("techIP", "personal-agent")).toBe("/techIP/personal-agent");
    expect(portalHref("media", "brand-kit")).toBe("/media/brand-kit");
    expect(portalHref("docs", "routing")).toBe("/media#docs");
    expect(portalHref("articleSeries", "personal-agent-os")).toBe("/articles/personal-agent-os");
    expect(portalHref("articles", "why-personal-agent", { series: "personal-agent-os" })).toBe(
      "/articles/personal-agent-os/why-personal-agent"
    );
  });
});
