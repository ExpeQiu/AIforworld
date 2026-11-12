import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access-gate";

export async function middleware(request: NextRequest) {
  const code = process.env.SITE_ACCESS_CODE?.trim();
  if (!code) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (pathname === "/access" || pathname.startsWith("/api/access")) return NextResponse.next();

  const expected = await accessToken(code);
  if (request.cookies.get(ACCESS_COOKIE)?.value === expected) return NextResponse.next();

  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || request.nextUrl.origin;
  const url = new URL("/access", site);
  if (pathname !== "/") url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
