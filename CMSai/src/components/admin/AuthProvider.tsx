"use client";

import { SessionProvider } from "next-auth/react";
import { nextAuthBasePath } from "@/lib/site-base";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  return <SessionProvider basePath={nextAuthBasePath()}>{children}</SessionProvider>;
}
