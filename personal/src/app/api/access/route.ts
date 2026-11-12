import { NextResponse } from "next/server";
import { ACCESS_COOKIE, accessToken } from "@/lib/access-gate";
import { logResume } from "@/lib/log";

export async function POST(request: Request) {
  const expected = process.env.SITE_ACCESS_CODE?.trim() ?? "";
  let code = "";
  try {
    const body = (await request.json()) as { code?: unknown };
    code = String(body.code ?? "").trim();
  } catch {
    code = "";
  }

  if (!expected || code !== expected) {
    logResume("warn", "access_denied");
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  logResume("info", "access_granted");
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ACCESS_COOKIE, await accessToken(expected), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return response;
}
