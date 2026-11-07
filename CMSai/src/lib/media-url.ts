import { withBasePath } from "@/lib/site-base";

/** 写入正文 / frontmatter 的规范路径（门户 resolveCmsMediaUrl 识别此前缀） */
export function mediaPublicPath(id: string): string {
  return `/api/public/media/${id}`;
}

/** 后台预览用，带 CMS basePath */
export function mediaDisplayUrl(idOrPath: string): string {
  const path = idOrPath.startsWith("/") ? idOrPath : mediaPublicPath(idOrPath);
  return withBasePath(path);
}
