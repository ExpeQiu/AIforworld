import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSafeHref, parseEvidence } from "./evidence.ts";

describe("evidence href safety", () => {
  it("accepts https, http and same-site paths", () => {
    assert.equal(isSafeHref("https://aiforworld.cn/hub/agent-systems"), true);
    assert.equal(isSafeHref("http://127.0.0.1:3011/products/sap-crm"), true);
    assert.equal(isSafeHref("/products/sap-crm"), true);
  });

  it("rejects javascript, protocol-relative and empty values", () => {
    assert.equal(isSafeHref("javascript:alert(1)"), false);
    assert.equal(isSafeHref("//evil.example"), false);
    assert.equal(isSafeHref(""), false);
    assert.equal(isSafeHref("ftp://files.example"), false);
  });

  it("drops malformed array items", () => {
    const items = parseEvidence([
      { title: "Agent 系统", href: "https://aiforworld.cn/hub/agent-systems" },
      { title: "坏链", href: "javascript:alert(1)" },
      { title: "", href: "/ok" },
      "not-an-object",
      { title: "产品页", href: "/products/sap-crm" },
    ]);
    assert.deepEqual(
      items.map((i) => i.href),
      ["https://aiforworld.cn/hub/agent-systems", "/products/sap-crm"],
    );
  });
});
