"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SiteSwitcher } from "@/components/admin/SiteSwitcher";
import { NavLinks } from "@/components/admin/NavLinks";
import { SignOutButton } from "@/components/admin/SignOutButton";
import { setCurrentSiteAction } from "@/lib/actions/site";
import { getSiteDef, type SiteKind } from "@/lib/sites-config";

const PORTAL_ONLY = ["/hub", "/content", "/creative", "/map"];
const RESUME_ONLY = ["/profile", "/timeline", "/skills", "/projects"];
const PRODUCT_ONLY = ["/products"];

function kindOf(siteId: string): SiteKind {
  return getSiteDef(siteId)?.kind ?? "wiki";
}

function matchesPrefix(pathname: string, prefixes: string[]) {
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** 切换站点组时，离开对方专属路由则回概览 */
function nextPath(pathname: string, nextKind: SiteKind) {
  const foreign = (kind: SiteKind) => {
    const blocked = [
      ...(kind === "portal" ? [] : PORTAL_ONLY),
      ...(kind === "resume" ? [] : RESUME_ONLY),
      ...(kind === "product" ? [] : PRODUCT_ONLY),
    ];
    return matchesPrefix(pathname, blocked) ? "/" : pathname;
  };
  if (nextKind === "portal" || nextKind === "resume" || nextKind === "product") {
    return foreign(nextKind);
  }
  if (matchesPrefix(pathname, [...PORTAL_ONLY, ...RESUME_ONLY, ...PRODUCT_ONLY])) {
    return "/";
  }
  return pathname;
}

export function AdminSidebar({
  siteId,
  sites,
  userName,
}: {
  siteId: string;
  sites: { id: string; name: string }[];
  userName: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [currentId, setCurrentId] = useState(siteId);
  const kind = kindOf(currentId);

  useEffect(() => {
    setCurrentId(siteId);
  }, [siteId]);

  function switchSite(nextId: string) {
    if (nextId === currentId || pending) return;
    const nextKind = kindOf(nextId);
    const target = nextPath(pathname, nextKind);
    setCurrentId(nextId);
    start(async () => {
      await setCurrentSiteAction(nextId);
      if (target !== pathname) router.push(target);
      router.refresh();
    });
  }

  return (
    <aside className="fixed inset-y-0 left-0 flex w-60 flex-col border-r border-white/10 bg-[var(--sidebar)] p-4">
      <div className="mb-5">
        <p className="text-[10px] uppercase tracking-[0.16em] text-[var(--sidebar-muted)]">CMSai</p>
        <h1 className="text-base font-semibold tracking-tight text-[#f2f4ed]">多站内容后台</h1>
      </div>
      <div className="mb-5 min-h-0 flex-1 overflow-y-auto pb-16">
        <p className="mb-2 px-2 text-[10px] font-medium uppercase tracking-[0.14em] text-[var(--sidebar-muted)]">
          站点
        </p>
        <SiteSwitcher sites={sites} currentId={currentId} pending={pending} onSelect={switchSite} />
        <div className="my-4 border-t border-white/10" />
        <NavLinks kind={kind} />
      </div>
      <div className="absolute bottom-4 left-4 right-4 text-xs text-[var(--sidebar-muted)]">
        <p className="truncate text-[#f2f4ed]/80">{userName}</p>
        <SignOutButton />
      </div>
    </aside>
  );
}
