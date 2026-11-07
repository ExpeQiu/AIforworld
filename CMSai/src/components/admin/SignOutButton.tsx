"use client";

import { signOut } from "next-auth/react";
import { withBasePath } from "@/lib/site-base";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="mt-2 inline-flex items-center gap-1 text-[var(--sidebar-muted)] hover:text-[var(--accent)]"
      onClick={() => signOut({ callbackUrl: withBasePath("/login") })}
    >
      <LogOut className="h-3 w-3" />
      退出
    </button>
  );
}
