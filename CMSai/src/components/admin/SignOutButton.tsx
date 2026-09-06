"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="mt-2 inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-900"
      onClick={() => signOut({ callbackUrl: "/login" })}
    >
      <LogOut className="h-3 w-3" />
      退出
    </button>
  );
}
