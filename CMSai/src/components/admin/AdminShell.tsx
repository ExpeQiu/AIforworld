import type { ReactNode } from "react";
import { SiteSwitcher } from "@/components/admin/SiteSwitcher";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { NavLinks } from "@/components/admin/NavLinks";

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
    <div className="min-h-screen bg-zinc-100">
      <aside className="fixed inset-y-0 left-0 w-60 border-r border-zinc-200 bg-white p-4">
        <div className="mb-6">
          <p className="text-xs uppercase tracking-wide text-zinc-400">CMSai</p>
          <h1 className="text-lg font-semibold">多站内容后台</h1>
        </div>
        <div className="mb-6">
          <p className="mb-1 text-xs text-zinc-500">当前站点</p>
          <SiteSwitcher sites={sites} currentId={siteId} />
        </div>
        <NavLinks />
        <div className="absolute bottom-4 left-4 right-4 text-xs text-zinc-500">
          <p className="truncate">{userName}</p>
          <SignOutButton />
        </div>
      </aside>
      <main className="ml-60 p-8">
        <p className="mb-4 text-sm text-zinc-500">{siteName}</p>
        {children}
      </main>
    </div>
  );
}
