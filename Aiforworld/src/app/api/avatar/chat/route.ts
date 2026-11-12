import { NextResponse } from "next/server";
import { isAllowedOrigin, parseAvatarRequest, replyToAvatar } from "@/lib/avatar-chat";
import { logPortal } from "@/lib/portal-log";

function extraOrigins(): string[] {
  return (process.env.AVATAR_ALLOWED_ORIGINS || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function corsHeaders(origin: string | null): Headers {
  const headers = new Headers();
  headers.set("Vary", "Origin");
  if (origin && isAllowedOrigin(origin, extraOrigins())) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "POST, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type");
  }
  return headers;
}

export async function OPTIONS(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin, extraOrigins())) {
    return new NextResponse(null, { status: 403 });
  }
  return new NextResponse(null, { status: 204, headers: corsHeaders(origin) });
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const started = Date.now();
  const headers = corsHeaders(origin);
  const extras = extraOrigins();
  if (origin && !isAllowedOrigin(origin, extras)) {
    logPortal("warn", "avatar.chat", {
      site: "",
      path: "",
      latency_ms: Date.now() - started,
      upstream: "forbidden",
    });
    return NextResponse.json({ reply: "来源未允许" }, { status: 403, headers });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ reply: "请求无法读取" }, { status: 400, headers });
  }
  const input = parseAvatarRequest(body);
  if (!input) {
    return NextResponse.json({ reply: "请求不完整" }, { status: 400, headers });
  }

  const result = await replyToAvatar(input, {
    mockMode: process.env.AVATAR_MOCK_MODE,
    baseUrl: process.env.SUPER_AI_BASE_URL,
    token: process.env.SUPER_AI_TOKEN,
  });
  logPortal(result.status === 200 ? "info" : "error", "avatar.chat", {
    request_id: result.requestId,
    site: input.site,
    path: input.path,
    latency_ms: Date.now() - started,
    upstream: result.upstream,
  });
  return NextResponse.json(
    { reply: result.reply, request_id: result.requestId },
    { status: result.status, headers },
  );
}
