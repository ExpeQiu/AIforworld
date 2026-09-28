import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { joinWikiHref, pathForContentType } from "./content-paths.ts";
import { shouldUseLocalWiki } from "./wiki-mode.ts";

describe("shouldUseLocalWiki", () => {
  it("uses local URLs when NEXT_PUBLIC_WIKI_LOCAL=true", () => {
    assert.equal(shouldUseLocalWiki({ NEXT_PUBLIC_WIKI_LOCAL: "true", NODE_ENV: "production" }), true);
  });

  it("uses public URLs when NEXT_PUBLIC_WIKI_LOCAL=false", () => {
    assert.equal(shouldUseLocalWiki({ NEXT_PUBLIC_WIKI_LOCAL: "false", NODE_ENV: "development" }), false);
  });

  it("defaults to public URLs in production", () => {
    assert.equal(shouldUseLocalWiki({ NODE_ENV: "production" }), false);
  });

  it("defaults to local URLs outside production", () => {
    assert.equal(shouldUseLocalWiki({ NODE_ENV: "development" }), true);
    assert.equal(shouldUseLocalWiki({}), true);
  });
});

describe("content path table", () => {
  it("builds wiki paths from architecture/content-paths.json", () => {
    assert.equal(pathForContentType("hub", "agent-systems"), "/hub/agent-systems");
    assert.equal(pathForContentType("techIP", "coding-agents"), "/techIP/coding-agents");
    assert.equal(pathForContentType("concept", "agent-loop"), "/concepts/agent-loop/");
    assert.equal(pathForContentType("guide", "tech-sector-valuation"), "/guides/tech-sector-valuation/");
    assert.equal(pathForContentType("media", "brand-kit"), "/media/brand-kit");
    assert.equal(pathForContentType("docs", "routing"), "/docs/routing");
  });

  it("uses the public host when local wiki mode is off", () => {
    const href = joinWikiHref({
      useLocal: false,
      localUrl: "http://127.0.0.1:4321",
      publicUrl: "https://aiwiki.aiforworld.cn/",
      type: "concept",
      slug: "agent-loop",
    });
    assert.equal(href, "https://aiwiki.aiforworld.cn/concepts/agent-loop/");
    const localHref = joinWikiHref({
      useLocal: true,
      localUrl: "http://127.0.0.1:4321",
      publicUrl: "https://aiwiki.aiforworld.cn/",
      type: "concept",
      slug: "agent-loop",
    });
    assert.equal(localHref, "http://127.0.0.1:4321/concepts/agent-loop/");
  });
});
