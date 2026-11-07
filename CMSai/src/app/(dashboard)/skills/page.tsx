import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ResumeOrderedAdmin } from "@/components/admin/ResumeOrderedAdmin";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import { str } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ResumeSkillsPage() {
  const siteId = await getCurrentSiteId();
  if (getSiteDef(siteId)?.kind !== "resume") redirect("/docs");

  const docs = await prisma.document.findMany({
    where: { siteId, collection: "skills" },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">技能</h2>
          <p className="text-sm text-[var(--muted)]">skills · 一人公司六维 · 对齐 /skills</p>
        </div>
        <Link href="/docs/new?collection=skills">
          <Button>新建技能</Button>
        </Link>
      </div>
      <ResumeOrderedAdmin
        emptyHint="尚无技能。建议对齐一人公司六维。"
        docs={docs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          frontmatter: doc.frontmatter,
        }))}
        meta={(fm) => str(fm.summary)}
      />
    </div>
  );
}
