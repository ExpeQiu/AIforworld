import assert from "node:assert/strict";
import { describe, it } from "node:test";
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
