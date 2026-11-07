import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ProjectsAdmin } from "@/components/admin/ProjectsAdmin";
import { prisma } from "@/lib/prisma";
import { getCurrentSiteId } from "@/lib/site-context";
import { getSiteDef } from "@/lib/sites-config";

export const dynamic = "force-dynamic";

export default async function ResumeProjectsPage() {
  const siteId = await getCurrentSiteId();
  if (getSiteDef(siteId)?.kind !== "resume") redirect("/docs");

  const docs = await prisma.document.findMany({
    where: { siteId, collection: { in: ["boards", "projects"] } },
    orderBy: { updatedAt: "desc" },
  });

  const boardDocs = docs.filter((d) => d.collection === "boards");
  const projectDocs = docs.filter((d) => d.collection === "projects");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">项目</h2>
          <p className="text-sm text-[var(--muted)]">boards + projects · 板块下挂项目</p>
        </div>
        <div className="flex gap-2">
          <Link href="/docs/new?collection=boards">
            <Button variant="outline">新建板块</Button>
          </Link>
          <Link href="/docs/new?collection=projects">
            <Button>新建项目</Button>
          </Link>
        </div>
      </div>
      <ProjectsAdmin
        boardDocs={boardDocs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          frontmatter: doc.frontmatter,
        }))}
        projectDocs={projectDocs.map((doc) => ({
          id: doc.id,
          title: doc.title,
          slug: doc.slug,
          collection: doc.collection,
          status: doc.status,
          updatedAt: doc.updatedAt.toISOString().slice(0, 10),
          frontmatter: doc.frontmatter,
        }))}
      />
    </div>
  );
}
