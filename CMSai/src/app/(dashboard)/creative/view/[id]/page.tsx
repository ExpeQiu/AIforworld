import { notFound, redirect } from "next/navigation";
import { CreativePreview } from "@/components/admin/CreativePreview";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import {
  creativePreviewKind,
  extractCreativeMedia,
} from "@/lib/creative-preview";
import { asRecord, str } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function CreativeViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (def?.kind !== "portal") redirect("/media");

  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || doc.siteId !== siteId) notFound();
  if (doc.collection !== "media" && doc.collection !== "docs") {
    redirect(`/docs/${doc.id}`);
  }

  const fm = asRecord(doc.frontmatter);
  const media = extractCreativeMedia({
    collection: doc.collection,
    image: str(fm.image),
    body: doc.body,
  });
  const kind = creativePreviewKind(doc.collection, media);

  return (
    <CreativePreview
      id={doc.id}
      title={doc.title}
      slug={doc.slug}
      collection={doc.collection}
      status={doc.status}
      summary={str(fm.summary) || str(fm.subtitle)}
      body={doc.body}
      kind={kind}
      media={media}
    />
  );
}
