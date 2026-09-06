"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { ensurePortalMap } from "@/lib/ensure-portal";
import { revalidatePortal } from "@/lib/revalidate-portal";
import { log } from "@/lib/logger";

async function actor() {
  const session = await requireAdminSession();
  return session.user.name || session.user.id;
}

export async function saveMapDomainAction(input: {
  id?: string;
  domainKey: string;
  name: string;
  order: number;
  backgroundImage?: string;
}) {
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") return { ok: false as const, error: "仅门户可编辑地图" };
  await ensurePortalMap(siteId);
  const data = {
    siteId,
    domainKey: input.domainKey.trim(),
    name: input.name.trim(),
    order: Number(input.order) || 0,
    backgroundImage: input.backgroundImage?.trim() || null,
  };
  try {
    if (input.id) {
      await prisma.mapDomain.update({ where: { id: input.id }, data });
    } else {
      await prisma.mapDomain.create({ data });
    }
    await prisma.auditLog.create({
      data: {
        actor: await actor(),
        action: input.id ? "map_domain_update" : "map_domain_create",
        siteId,
        detail: data.domainKey,
      },
    });
    log("info", "map_domain_save", { siteId, domainKey: data.domainKey });
    revalidatePath("/map");
    await revalidatePortal(["/map"]);
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteMapDomainAction(id: string) {
  const siteId = await getCurrentSiteId();
  const domain = await prisma.mapDomain.findUnique({ where: { id } });
  if (!domain || domain.siteId !== siteId) return { ok: false as const, error: "领域不存在" };
  await prisma.mapDomain.delete({ where: { id } });
  await prisma.auditLog.create({
    data: { actor: await actor(), action: "map_domain_delete", siteId, detail: domain.domainKey },
  });
  revalidatePath("/map");
  await revalidatePortal(["/map"]);
  return { ok: true as const };
}

export async function saveMapTechniqueAction(input: {
  id?: string;
  domainId: string;
  techniqueKey: string;
  name: string;
  description: string;
  keyInnovation?: string;
  coverImage?: string;
  order: number;
  parentId?: string | null;
}) {
  const siteId = await getCurrentSiteId();
  const domain = await prisma.mapDomain.findUnique({ where: { id: input.domainId } });
  if (!domain || domain.siteId !== siteId) return { ok: false as const, error: "领域不存在" };
  const data = {
    domainId: input.domainId,
    techniqueKey: input.techniqueKey.trim(),
    name: input.name.trim(),
    description: input.description.trim(),
    keyInnovation: input.keyInnovation?.trim() || null,
    coverImage: input.coverImage?.trim() || null,
    order: Number(input.order) || 0,
    parentId: input.parentId || null,
  };
  try {
    if (input.id) {
      await prisma.mapTechnique.update({ where: { id: input.id }, data });
    } else {
      await prisma.mapTechnique.create({ data });
    }
    await prisma.auditLog.create({
      data: {
        actor: await actor(),
        action: input.id ? "map_tech_update" : "map_tech_create",
        siteId,
        detail: data.techniqueKey,
      },
    });
    log("info", "map_tech_save", { siteId, techniqueKey: data.techniqueKey });
    revalidatePath("/map");
    await revalidatePortal(["/map"]);
    return { ok: true as const };
  } catch (err) {
    return { ok: false as const, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function deleteMapTechniqueAction(id: string) {
  const siteId = await getCurrentSiteId();
  const tech = await prisma.mapTechnique.findUnique({
    where: { id },
    include: { domain: true },
  });
  if (!tech || tech.domain.siteId !== siteId) return { ok: false as const, error: "节点不存在" };
  await prisma.mapTechnique.delete({ where: { id } });
  await prisma.auditLog.create({
    data: { actor: await actor(), action: "map_tech_delete", siteId, detail: tech.techniqueKey },
  });
  revalidatePath("/map");
  await revalidatePortal(["/map"]);
  return { ok: true as const };
}
