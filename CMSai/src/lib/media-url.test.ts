import { describe, expect, it } from "vitest";
import { mediaDisplayUrl, mediaPublicPath } from "@/lib/media-url";

describe("media-url", () => {
  it("规范公开路径不含 basePath", () => {
    expect(mediaPublicPath("abc")).toBe("/api/public/media/abc");
  });

  it("展示 URL 在无 basePath 时与公开路径一致", () => {
    expect(mediaDisplayUrl("abc")).toBe("/api/public/media/abc");
    expect(mediaDisplayUrl("/api/public/media/abc")).toBe("/api/public/media/abc");
  });
});
