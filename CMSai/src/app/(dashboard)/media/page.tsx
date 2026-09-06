import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { getCurrentSiteId } from "@/lib/site-context";
import { listSiteMedia } from "@/lib/media-list";

export const dynamic = "force-dynamic";

export default async function MediaAdminPage() {
  const siteId = await getCurrentSiteId();
  const items = await listSiteMedia(siteId);
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">素材库</h2>
      <p className="text-sm text-zinc-500">
        上传后可在文档封面选择。公开地址为 <code>/api/public/media/id</code>。
      </p>
      <MediaLibrary items={items} />
    </div>
  );
}
