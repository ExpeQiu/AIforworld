import { mediaDisplayUrl } from "@/lib/media-url";

export type CreativePreviewKind = "image" | "video" | "document";

export type CreativeMediaAsset = {
  kind: "image" | "video";
  src: string;
  alt: string;
};

function isLikelyVideoUrl(url: string): boolean {
  return (
    /\.(mp4|webm|ogg|mov)(\?|#|$)/i.test(url) ||
    /youtube\.com|youtu\.be|vimeo\.com/i.test(url)
  );
}

/** 从 frontmatter.image 与正文提取可预览的媒体地址 */
export function extractCreativeMedia(opts: {
  collection: string;
  image?: string;
  body?: string;
}): CreativeMediaAsset | null {
  const image = String(opts.image || "").trim();
  const body = String(opts.body || "");

  if (image) {
    return {
      kind: isLikelyVideoUrl(image) ? "video" : "image",
      src: mediaDisplayUrl(image),
      alt: "",
    };
  }

  const mdImage = body.match(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/);
  if (mdImage?.[1]) {
    const src = mdImage[1].trim();
    return {
      kind: isLikelyVideoUrl(src) ? "video" : "image",
      src: mediaDisplayUrl(src),
      alt: "",
    };
  }

  const videoTag = body.match(/<video[^>]+src=["']([^"']+)["'][^>]*>/i);
  if (videoTag?.[1]) {
    return {
      kind: "video",
      src: mediaDisplayUrl(videoTag[1].trim()),
      alt: "",
    };
  }

  const link = body.match(/\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)/);
  if (link?.[2] && isLikelyVideoUrl(link[2])) {
    return { kind: "video", src: link[2], alt: link[1] || "" };
  }

  return null;
}

export function creativePreviewKind(collection: string, media: CreativeMediaAsset | null): CreativePreviewKind {
  if (collection === "media" && media) return media.kind;
  if (collection === "media") return "image";
  return "document";
}
