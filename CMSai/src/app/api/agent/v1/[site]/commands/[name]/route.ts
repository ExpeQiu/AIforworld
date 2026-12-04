import { handleWikiCommand } from "@/lib/agent/site-endpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ site: string; name: string }> };

export async function POST(request: Request, ctx: Ctx) {
  const { site, name } = await ctx.params;
  return handleWikiCommand(request, site, name);
}
