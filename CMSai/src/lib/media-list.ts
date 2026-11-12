import { listMedia } from "@/lib/services/media";

export { mediaPublicPath, mediaDisplayUrl } from "@/lib/media-url";

export async function listSiteMedia(siteId: string) {
  return listMedia({ siteId });
}
