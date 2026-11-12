import { describe, expect, it } from "vitest";
import { creativePreviewKind, extractCreativeMedia } from "@/lib/creative-preview";

describe("creative-preview", () => {
  it("docs 集合走文档预览", () => {
    expect(creativePreviewKind("docs", null)).toBe("document");
  });

  it("media 优先用 frontmatter.image", () => {
    const media = extractCreativeMedia({
      collection: "media",
      image: "/api/public/media/abc",
      body: "说明文字",
    });
    expect(media?.kind).toBe("image");
    expect(media?.src).toContain("/api/public/media/abc");
  });

  it("从正文提取 markdown 图片", () => {
    const media = extractCreativeMedia({
      collection: "media",
      body: "开场\n\n![封面](/api/public/media/xyz)\n",
    });
    expect(media?.kind).toBe("image");
    expect(media?.src).toContain("/api/public/media/xyz");
  });

  it("识别视频扩展名", () => {
    const media = extractCreativeMedia({
      collection: "media",
      image: "https://cdn.example.com/clip.mp4",
    });
    expect(media?.kind).toBe("video");
  });
});
