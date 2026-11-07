import Link from "next/link";
import { redirect } from "next/navigation";
import { DocumentForm } from "@/components/admin/DocumentForm";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { siteFieldOptions } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { loadResumeDocOptions } from "@/lib/resume-doc-options";
import { asRecord, type DocumentStatus } from "@/lib/utils";
import { log } from "@/lib/logger";

export const dynamic = "force-dynamic";

export default async function ResumeProfilePage() {
  const siteId = await getCurrentSiteId();
  const def = getSiteDef(siteId);
  if (def?.kind !== "resume") redirect("/docs");

  const [doc, resumeOpts] = await Promise.all([
    prisma.document.findFirst({
      where: { siteId, collection: "profile" },
      orderBy: { updatedAt: "desc" },
    }),
    loadResumeDocOptions(siteId),
  ]);

  log("info", "resume_profile_page", { siteId, found: Boolean(doc), id: doc?.id });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">档案</h2>
          <p className="text-sm text-[var(--muted)]">profile · 履历站首页姓名 / headline / focus</p>
        </div>
        {doc ? (
          <Link href={`/docs/${doc.id}`}>
            <Button variant="outline" size="sm">
              在文档页打开
            </Button>
          </Link>
        ) : null}
      </div>
      <DocumentForm
        siteId={siteId}
        kind="resume"
        options={siteFieldOptions(siteId)}
        defaultCollection="profile"
        skillOptions={resumeOpts.skillOptions}
        boardOptions={resumeOpts.boardOptions}
        productOptions={resumeOpts.productOptions}
        stageOptions={resumeOpts.stageOptions}
        initial={
          doc
            ? {
                id: doc.id,
                slug: doc.slug,
                title: doc.title,
                body: doc.body,
                status: doc.status as DocumentStatus,
                frontmatter: asRecord(doc.frontmatter),
              }
            : undefined
        }
      />
    </div>
  );
}
