import { handleWikiManifest } from "@/lib/agent/site-endpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ site: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const { site } = await ctx.params;
  return handleWikiManifest(request, site);
}
