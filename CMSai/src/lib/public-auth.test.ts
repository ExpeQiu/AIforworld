import { describe, expect, it } from "vitest";
import { tokenMatches } from "@/lib/public-auth";

describe("tokenMatches", () => {
  it("空期望则放行", () => {
    expect(tokenMatches("anything", "")).toBe(true);
  });

  it("匹配成功", () => {
    expect(tokenMatches("secret", "secret")).toBe(true);
  });

  it("长度不同失败", () => {
    expect(tokenMatches("ab", "abc")).toBe(false);
  });
});
