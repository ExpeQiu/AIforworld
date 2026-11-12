import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MarkdownPreview } from "@/components/admin/MarkdownPreview";
import type { CreativeMediaAsset, CreativePreviewKind } from "@/lib/creative-preview";

type Props = {
  id: string;
  title: string;
  slug: string;
  collection: string;
  status: string;
  summary?: string;
  body: string;
  kind: CreativePreviewKind;
  media: CreativeMediaAsset | null;
};

export function CreativePreview({
  id,
  title,
  slug,
  collection,
  status,
  summary,
  body,
  kind,
  media,
}: Props) {
  const isMedia = kind === "image" || kind === "video";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--muted)]">
            {isMedia ? (kind === "video" ? "视频预览" : "图片预览") : "文档预览"}
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">{title}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--muted)]">
            <span className="font-mono text-xs">{slug}</span>
            <span>·</span>
            <span>{collection}</span>
            <Badge
              tone={status === "PUBLISHED" ? "green" : status === "ARCHIVED" ? "zinc" : "amber"}
            >
              {status === "ARCHIVED" ? "已归档" : status}
            </Badge>
          </div>
          {summary ? <p className="mt-3 max-w-3xl text-sm leading-relaxed text-[var(--muted)]">{summary}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/creative">
            <Button size="sm" variant="outline">
              返回创意
            </Button>
          </Link>
          <Link href={`/docs/${id}`}>
            <Button size="sm">编辑</Button>
          </Link>
        </div>
      </div>

      {isMedia ? (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[#0f1412]">
          {media ? (
            kind === "video" ? (
              /youtube\.com|youtu\.be|vimeo\.com/i.test(media.src) ? (
                <div className="flex min-h-[20rem] flex-col items-center justify-center gap-3 p-8 text-center text-[#f2f4ed]">
                  <p className="text-sm text-white/70">外链视频</p>
                  <a
                    href={media.src}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#9fd6b0] underline underline-offset-2"
                  >
                    {media.alt || media.src}
                  </a>
                </div>
              ) : (
                <video
                  src={media.src}
                  controls
                  playsInline
                  className="mx-auto max-h-[70vh] w-full bg-black object-contain"
                />
              )
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={media.src}
                alt={media.alt || title}
                className="mx-auto max-h-[70vh] w-full object-contain"
              />
            )
          ) : (
            <div className="flex min-h-[16rem] items-center justify-center p-8 text-sm text-white/60">
              未找到可预览的图片或视频。请在编辑页设置封面或在正文插入媒体。
            </div>
          )}
        </div>
      ) : (
        <div className="min-h-[28rem]">
          <MarkdownPreview source={body} />
        </div>
      )}

      {isMedia && body.trim() ? (
        <details className="rounded-lg border border-[var(--border)] bg-white p-4">
          <summary className="cursor-pointer text-sm font-medium text-[var(--muted)]">附带说明（Markdown）</summary>
          <div className="mt-3 max-h-64 overflow-auto">
            <MarkdownPreview source={body} />
          </div>
        </details>
      ) : null}
    </div>
  );
}
