"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdminSession } from "@/lib/session";
import { getCurrentSiteId } from "@/lib/site-context";
import { ensurePortalSettings } from "@/lib/ensure-portal";
import { DEFAULT_HUB_SECTIONS, type HubSection } from "@/lib/portal-defaults";
import { parseFrontmatter } from "@/lib/schema/registry";
import { asRecord, toFrontmatterText, type DocumentStatus } from "@/lib/utils";
import { revalidatePortal } from "@/lib/revalidate-portal";
import { log } from "@/lib/logger";

function slugify(title: string): string {
  const ascii = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (ascii.length >= 2) return ascii.slice(0, 48);
  return `card-${Date.now().toString(36)}`;
}

async function actor() {
  const session = await requireAdminSession();
  return session.user.name || session.user.id;
}

export async function saveHubSectionsAction(sections: HubSection[]) {
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") return { ok: false as const, error: "仅门户可编排 Hub" };
  const current = await ensurePortalSettings(siteId);
  const next = DEFAULT_HUB_SECTIONS.map((base) => {
    const hit = sections.find((s) => s.key === base.key);
    return {
      ...base,
      title: hit?.title.trim() || base.title,
      visible: hit ? hit.visible !== false : base.visible,
      order: Number(hit?.order ?? base.order),
    };
  });
  await prisma.siteSettings.update({
    where: { siteId },
    data: { hubSections: JSON.stringify(next) },
  });
  await prisma.auditLog.create({
    data: { actor: await actor(), action: "hub_sections_update", siteId, detail: next.map((s) => s.title).join(",") },
  });
  log("info", "hub_sections_update", { siteId });
  revalidatePath("/hub");
  await revalidatePortal(["/hub", "/techIP"]);
  return { ok: true as const, sections: next, kept: current.name };
}

export async function saveHubCardAction(input: {
  id: string;
  title: string;
  subtitle?: string;
  summary?: string;
  image?: string;
  status: DocumentStatus;
}) {
  const siteId = await getCurrentSiteId();
  const doc = await prisma.document.findUnique({ where: { id: input.id } });
  if (!doc || doc.siteId !== siteId) return { ok: false as const, error: "文档不存在" };
  const fm = asRecord(doc.frontmatter);
  const nextFm = {
    ...fm,
    title: input.title,
    slug: doc.slug,
    collection: doc.collection,
    subtitle: input.subtitle || undefined,
    summary: input.summary ?? fm.summary ?? "",
    image: input.image || undefined,
    group: doc.collection === "techIP" ? "tech-ip" : "hub",
    order: Number(fm.order ?? 0),
  };
  const parsed = parseFrontmatter(siteId, nextFm);
  if (!parsed.success) return { ok: false as const, error: parsed.error };
  await prisma.document.update({
    where: { id: doc.id },
    data: {
      title: input.title,
      status: input.status,
      frontmatter: toFrontmatterText(parsed.data),
    },
  });
  log("info", "hub_card_update", { siteId, documentId: doc.id, slug: doc.slug });
  revalidatePath("/hub");
  revalidatePath("/docs");
  if (input.status === "PUBLISHED") await revalidatePortal(["/hub", "/techIP"]);
  return { ok: true as const };
}

export async function reorderHubCardsAction(ids: string[]) {
  const siteId = await getCurrentSiteId();
  const docs = await prisma.document.findMany({
    where: { siteId, id: { in: ids } },
  });
  const byId = new Map(docs.map((d) => [d.id, d]));
  for (const [index, id] of ids.entries()) {
    const doc = byId.get(id);
    if (!doc) continue;
    const fm = asRecord(doc.frontmatter);
    fm.order = index + 1;
    fm.title = doc.title;
    fm.slug = doc.slug;
    fm.collection = doc.collection;
    const parsed = parseFrontmatter(siteId, fm);
    if (!parsed.success) continue;
    await prisma.document.update({
      where: { id },
      data: { frontmatter: toFrontmatterText(parsed.data) },
    });
  }
  log("info", "hub_cards_reorder", { siteId, count: ids.length });
  revalidatePath("/hub");
  await revalidatePortal(["/hub", "/techIP"]);
  return { ok: true as const };
}

export async function createHubCardAction(input: {
  collection: "hub" | "techIP";
  title: string;
  subtitle?: string;
  image?: string;
}) {
  const siteId = await getCurrentSiteId();
  if (siteId !== "aiforworld") return { ok: false as const, error: "仅门户可编排 Hub" };
  const title = input.title.trim();
  if (!title) return { ok: false as const, error: "请填写标题" };
  let slug = slugify(title);
  const exists = await prisma.document.findUnique({ where: { siteId_slug: { siteId, slug } } });
  if (exists) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const siblings = await prisma.document.count({ where: { siteId, collection: input.collection } });
  const group = input.collection === "techIP" ? "tech-ip" : "hub";
  const payload = {
    title,
    slug,
    collection: input.collection,
    summary: input.subtitle || "",
    subtitle: input.subtitle || undefined,
    image: input.image || undefined,
    group,
    order: siblings + 1,
  };
  const parsed = parseFrontmatter(siteId, payload);
  if (!parsed.success) return { ok: false as const, error: parsed.error };
  const created = await prisma.document.create({
    data: {
      siteId,
      slug,
      collection: input.collection,
      title,
      body: "",
      status: "PUBLISHED",
      frontmatter: toFrontmatterText(parsed.data),
    },
  });
  await prisma.auditLog.create({
    data: { actor: await actor(), action: "hub_card_create", siteId, documentId: created.id, detail: slug },
  });
  log("info", "hub_card_create", { siteId, documentId: created.id, slug });
  revalidatePath("/hub");
  await revalidatePortal(["/hub", "/techIP"]);
  return { ok: true as const, id: created.id };
}

export async function deleteHubCardAction(id: string) {
  const siteId = await getCurrentSiteId();
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || doc.siteId !== siteId) return { ok: false as const, error: "文档不存在" };
  await prisma.document.delete({ where: { id } });
  await prisma.auditLog.create({
    data: { actor: await actor(), action: "hub_card_delete", siteId, detail: doc.slug },
  });
  log("info", "hub_card_delete", { siteId, slug: doc.slug });
  revalidatePath("/hub");
  revalidatePath("/docs");
  await revalidatePortal(["/hub", "/techIP"]);
  return { ok: true as const };
}
