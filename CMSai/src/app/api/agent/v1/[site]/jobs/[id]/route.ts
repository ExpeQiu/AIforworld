import { handleWikiJob } from "@/lib/agent/site-endpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ site: string; id: string }> };

export async function GET(request: Request, ctx: Ctx) {
  const { site, id } = await ctx.params;
  return handleWikiJob(request, site, id);
}
