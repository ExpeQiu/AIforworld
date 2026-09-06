import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";

export function getCmsApiToken(): string {
  return process.env.CMS_API_TOKEN || "";
}

export function extractApiToken(request: Request): string {
  const header = request.headers.get("authorization") || "";
  if (header.toLowerCase().startsWith("bearer ")) {
    return header.slice(7).trim();
  }
  return (
    request.headers.get("x-cms-api-token") ||
    new URL(request.url).searchParams.get("token") ||
    ""
  );
}

export function tokenMatches(provided: string, expected: string): boolean {
  if (!expected) return true;
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export function unauthorized(): NextResponse {
  return NextResponse.json({ error: "unauthorized" }, { status: 401 });
}

export function requirePublicToken(request: Request): NextResponse | null {
  const expected = getCmsApiToken();
  if (!expected) return null;
  if (tokenMatches(extractApiToken(request), expected)) return null;
  return unauthorized();
}
