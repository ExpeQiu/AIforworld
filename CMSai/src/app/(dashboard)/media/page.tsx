import Link from "next/link";
import { MediaLibrary } from "@/components/admin/MediaLibrary";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import { listSiteMedia } from "@/lib/media-list";

export const dynamic = "force-dynamic";

export default async function MediaAdminPage() {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  const items = await listSiteMedia(siteId);
  const isPortal = def?.kind === "portal";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">媒体库</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          按类型归档（封面 / 插画 / 品牌 / 截图 / 其他）。上传后可在任意文档封面与正文中嵌入；公开地址为{" "}
          <code>/api/public/media/id</code>
          {isPortal ? (
            <>
              。门户可将素材「发布到创意」，生成{" "}
              <Link href="/creative" className="text-[#2f5d3a] hover:underline">
                创意
              </Link>{" "}
              素材页草稿。
            </>
          ) : (
            <>。当前站文档编辑页可直接选用本库素材。</>
          )}
        </p>
      </div>
      <MediaLibrary items={items} canPublishToCreative={isPortal} />
    </div>
  );
}
