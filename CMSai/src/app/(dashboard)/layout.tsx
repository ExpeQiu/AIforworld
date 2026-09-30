import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSession } from "@/lib/session";
import { getCurrentSite } from "@/lib/site-context";
import { prisma } from "@/lib/prisma";
import { ensureSites } from "@/lib/services/sites";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user) redirect("/login");
  await ensureSites();
  const site = await getCurrentSite();
  if (!site) redirect("/login");
  const sites = await prisma.site.findMany({ orderBy: { id: "asc" } });

  return (
    <AdminShell
      siteId={site.id}
      siteName={site.name}
      sites={sites.map((s) => ({ id: s.id, name: s.name }))}
      userName={session.user.name || session.user.id}
    >
      {children}
    </AdminShell>
  );
}
