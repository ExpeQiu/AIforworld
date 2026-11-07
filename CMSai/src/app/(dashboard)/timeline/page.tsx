import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ResumeOrderedAdmin } from "@/components/admin/ResumeOrderedAdmin";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";
import { str } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ResumeTimelinePage() {
  const siteId = await getCurrentSiteId();
  if (getSiteDef(siteId)?.kind !== "resume") redirect("/docs");

  const docs = await prisma.document.findMany({
    where: { siteId, collection: "stages" },
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">时间轴</h2>
          <p className="text-sm text-[var(--muted)]">stages · 对齐履历站 /timeline</p>
        </div>
        <Link href="/docs/new?collection=stages">
          <Button>新建阶段</Button>
        </Link>
      </div>
      <ResumeOrderedAdmin
        emptyHint="尚无阶段。按职业时间线新建 stages。"
        docs={docs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          frontmatter: doc.frontmatter,
        }))}
        meta={(fm) =>
          [str(fm.org), str(fm.role), `${str(fm.period_start)}–${str(fm.period_end) || "今"}`]
            .filter(Boolean)
            .join(" · ")
        }
      />
    </div>
  );
}
