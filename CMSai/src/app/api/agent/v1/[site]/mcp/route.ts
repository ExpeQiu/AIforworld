import { handleWikiMcp } from "@/lib/agent/site-endpoints";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ site: string }> };

async function handle(request: Request, ctx: Ctx) {
  const { site } = await ctx.params;
  return handleWikiMcp(request, site);
}

export async function GET(request: Request, ctx: Ctx) {
  return handle(request, ctx);
}

export async function POST(request: Request, ctx: Ctx) {
  return handle(request, ctx);
}

export async function DELETE(request: Request, ctx: Ctx) {
  return handle(request, ctx);
}
