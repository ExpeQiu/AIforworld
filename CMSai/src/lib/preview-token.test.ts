import { describe, expect, it } from "vitest";
import { signPreviewToken, verifyPreviewToken } from "@/lib/preview-token";

describe("preview token", () => {
  it("签发后可校验", () => {
    const token = signPreviewToken({
      siteId: "aiforworld",
      collection: "hub",
      slug: "agent-systems",
    });
    const payload = verifyPreviewToken(token);
    expect(payload?.slug).toBe("agent-systems");
    expect(payload?.collection).toBe("hub");
  });

  it("篡改后失败", () => {
    const token = signPreviewToken({
      siteId: "aiforworld",
      collection: "hub",
      slug: "agent-systems",
    });
    expect(verifyPreviewToken(`${token}x`)).toBeNull();
  });
});
