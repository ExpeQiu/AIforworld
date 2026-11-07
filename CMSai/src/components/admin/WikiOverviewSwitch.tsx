"use client";

import type { ReactNode } from "react";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setCurrentSiteAction } from "@/lib/actions/site";
import { cn } from "@/lib/utils";

export function WikiOverviewSwitch({
  siteId,
  active,
  children,
}: {
  siteId: string;
  active: boolean;
  children: ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => {
        if (active) {
          router.push("/docs");
          return;
        }
        start(async () => {
          await setCurrentSiteAction(siteId);
          router.refresh();
        });
      }}
      className={cn(
        "rounded-xl border p-5 text-left shadow-sm transition-colors",
        active
          ? "border-[var(--accent)] bg-[var(--card)] ring-1 ring-[var(--accent)]"
          : "border-[var(--border)] bg-[var(--card)] hover:border-[#111c1b]/30",
        pending && "opacity-60"
      )}
    >
      {children}
    </button>
  );
}
