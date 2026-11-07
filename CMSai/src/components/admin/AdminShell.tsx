import type { ReactNode } from "react";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export function AdminShell({
  siteName,
  siteId,
  sites,
  userName,
  children,
}: {
  siteName: string;
  siteId: string;
  sites: { id: string; name: string }[];
  userName: string;
  children: ReactNode;
}) {
  return (
    <div className="admin-shell min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <AdminSidebar siteId={siteId} sites={sites} userName={userName} />
      <main className="ml-60 p-8">
        <p className="mb-4 text-sm text-[var(--muted)]">{siteName}</p>
        {children}
      </main>
    </div>
  );
}
