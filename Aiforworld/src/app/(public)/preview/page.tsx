import { notFound } from "next/navigation";
import { DetailView } from "@/components/web/DetailView";
import { fetchCmsPreview, isCmsMockMode } from "@/lib/cms-client";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ token?: string }> };

export default async function PreviewPage({ searchParams }: Props) {
  const { token } = await searchParams;
  if (!token || isCmsMockMode()) notFound();

  const doc = await fetchCmsPreview(token);
  if (!doc) notFound();

  const listHref =
    doc.collection === "techIP" ? "/techIP" : doc.collection === "media" ? "/media" : "/hub";
  const listLabel =
    doc.collection === "techIP" ? "能力 IP" : doc.collection === "media" ? "素材中心" : "知识枢纽";

  return (
    <div>
      <p className="bg-amber-50 px-4 py-2 text-center text-xs text-amber-800">草稿预览，未公开</p>
      <DetailView
        title={doc.title}
        summary={doc.summary}
        body={doc.body}
        listHref={listHref}
        listLabel={listLabel}
      />
    </div>
  );
}
