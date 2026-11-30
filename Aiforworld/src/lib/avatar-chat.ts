export type AvatarRequest = {
  utterance: string;
  site: string;
  path: string;
  title: string;
};

export type AvatarEnv = {
  mockMode?: string;
  baseUrl?: string;
  token?: string;
};

export type AvatarResult = {
  status: number;
  reply: string;
  requestId: string;
  upstream: string;
};

const PUBLIC_ORIGINS = [
  "https://www.aiforworld.cn",
  "https://qiubin.aiforworld.cn",
  "https://pd.aiforworld.cn",
  "https://aiwiki.aiforworld.cn",
  "https://autocar.aiforworld.cn",
  "https://fanc.aiforworld.cn",
  "https://oswiki.aiforworld.cn",
];

const LOCAL_PORTS = new Set([3010, 3011, 3012, 4321, 4322, 4323, 4324]);

export function isAllowedOrigin(origin: string | null, extra: string[] = []): boolean {
  if (!origin) return true;
  if (PUBLIC_ORIGINS.includes(origin) || extra.includes(origin)) return true;
  try {
    const url = new URL(origin);
    const local = url.hostname === "127.0.0.1" || url.hostname === "localhost";
    return local && LOCAL_PORTS.has(Number(url.port));
  } catch {
    return false;
  }
}

export function parseAvatarRequest(body: unknown): AvatarRequest | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  const utterance = typeof record.utterance === "string" ? record.utterance.trim() : "";
  const site = typeof record.site === "string" ? record.site.trim() : "";
  const path = typeof record.path === "string" ? record.path.trim() : "";
  const title = typeof record.title === "string" ? record.title.trim() : "";
  if (!utterance || utterance.length > 2000) return null;
  if (site.length > 64 || path.length > 512 || title.length > 200) return null;
  return { utterance, site, path: path || "/", title };
}

export function mockReply(path: string): string {
  return `我在 ${path}。说下去。`;
}

export function mockEnabled(env: AvatarEnv): boolean {
  if (env.mockMode === "true") return true;
  return !(env.baseUrl || "").trim();
}

function extractReply(text: string): string {
  const raw = text.trim();
  if (!raw) return "";
  try {
    const json = JSON.parse(raw) as Record<string, unknown>;
    if (typeof json.reply === "string") return json.reply.trim();
    if (typeof json.text === "string") return json.text.trim();
    if (typeof json.message === "string") return json.message.trim();
  } catch {
    return raw;
  }
  return "";
}

export async function replyToAvatar(
  input: AvatarRequest,
  env: AvatarEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<AvatarResult> {
  const requestId = crypto.randomUUID();
  if (mockEnabled(env)) {
    return { status: 200, reply: mockReply(input.path), requestId, upstream: "mock" };
  }

  const headers: Record<string, string> = { "content-type": "application/json" };
  const token = (env.token || "").trim();
  if (token) headers.authorization = `Bearer ${token}`;

  let upstream = "error";
  try {
    const res = await fetchImpl((env.baseUrl || "").trim(), {
      method: "POST",
      headers,
      body: JSON.stringify({
        utterance: input.utterance,
        site: input.site,
        path: input.path,
        title: input.title,
      }),
      signal: AbortSignal.timeout(20_000),
    });
    upstream = String(res.status);
    const reply = extractReply(await res.text());
    if (!res.ok || !reply) {
      return { status: 502, reply: "超级 AI 没有返回", requestId, upstream };
    }
    return { status: 200, reply, requestId, upstream };
  } catch {
    return { status: 502, reply: "超级 AI 没有返回", requestId, upstream };
  }
}
