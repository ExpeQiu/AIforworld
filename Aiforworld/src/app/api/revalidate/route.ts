import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { logPortal } from "@/lib/portal-log";

export async function POST(request: Request) {
  const secret = request.headers.get("x-revalidate-secret");
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  let paths = ["/"];
  try {
    const body = (await request.json()) as { paths?: string[] };
    if (Array.isArray(body.paths) && body.paths.length) paths = body.paths;
  } catch {
    paths = ["/"];
  }
  for (const p of paths) {
    revalidatePath(p);
  }
  revalidatePath("/", "layout");
  logPortal("info", "revalidate", { paths });
  return NextResponse.json({ ok: true, paths });
}
