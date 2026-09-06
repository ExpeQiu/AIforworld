import { createHmac, timingSafeEqual } from "crypto";

export type PreviewPayload = {
  siteId: string;
  collection: string;
  slug: string;
  exp: number;
};

function secret(): string {
  return process.env.CMS_API_TOKEN || process.env.NEXTAUTH_SECRET || "cmsai-preview";
}

export function signPreviewToken(
  payload: Omit<PreviewPayload, "exp">,
  ttlSec = 3600
): string {
  const body: PreviewPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSec,
  };
  const json = Buffer.from(JSON.stringify(body)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(json).digest("base64url");
  return `${json}.${sig}`;
}

export function verifyPreviewToken(token: string): PreviewPayload | null {
  const [json, sig] = token.split(".");
  if (!json || !sig) return null;
  const expected = createHmac("sha256", secret()).update(json).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(json, "base64url").toString()) as PreviewPayload;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (!payload.siteId || !payload.collection || !payload.slug) return null;
    return payload;
  } catch {
    return null;
  }
}

export function portalPublicUrl(): string {
  return (process.env.PORTAL_PUBLIC_URL || "http://127.0.0.1:3010").replace(/\/$/, "");
}
