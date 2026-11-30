import { prisma } from "@/lib/prisma";
import { collectionFromType } from "@/lib/content-path";
import { missingRelated, parseFrontmatter } from "@/lib/schema/registry";
import { getSiteDef } from "@/lib/sites-config";
import { log } from "@/lib/logger";
import { portalPathsForCollection, revalidatePortal } from "@/lib/revalidate-portal";
import { asRecord, toFrontmatterText, type DocumentStatus } from "@/lib/utils";
import { assertPublishable } from "@/lib/services/review";

export type DocumentInput = {
  id?: string;
  slug: string;
  title: string;
  body: string;
  status: DocumentStatus;
  frontmatter: Record<string, unknown>;
};

export type ServiceCode = "validation" | "not_found" | "conflict" | "unknown";

export type ServiceError = {
  ok: false;
  error: string;
  code: ServiceCode;
};

export type PreparedDocument = {
  ok: true;
  collection: string;
  parsed: Record<string, unknown>;
};

export function prepareDocumentPayload(siteId: string, input: DocumentInput): PreparedDocument | ServiceError {
  const def = getSiteDef(siteId);
  if (!def) return { ok: false, error: "未知站点", code: "validation" };

  const fm: Record<string, unknown> = { ...input.frontmatter, title: input.title, slug: input.slug };
  if (def.kind === "portal") {
    fm.collection = String(fm.collection || "hub");
  }
  if (def.kind === "resume" || def.kind === "product") {
    fm.collection = String(fm.collection || (def.kind === "product" ? "products" : "projects"));
    if (fm.collection === "profile") {
      fm.slug = "profile";
      fm.name = String(fm.name || input.title);
      fm.title = String(fm.title || fm.name);
    }
  }
  const parsed = parseFrontmatter(siteId, fm);
  if (!parsed.success) return { ok: false, error: parsed.error, code: "validation" };

  const collection =
    def.kind === "wiki"
      ? collectionFromType(String((parsed.data as { type: string }).type))
      : String((parsed.data as { collection: string }).collection);

  return { ok: true, collection, parsed: asRecord(parsed.data) };
}

async function siblingSlugs(
  siteId: string,
  excludeId?: string,
  extraSlug?: string,
  collection?: string,
  extraSlugs: string[] = [],
) {
  const siblings = await prisma.document.findMany({
    where: {
      siteId,
      ...( (siteId === "resume" || siteId === "products") && collection ? { collection } : {}),
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
    select: { slug: true },
  });
  const slugs = new Set(siblings.map((d) => d.slug));
  if (extraSlug) slugs.add(extraSlug);
  // 同批次待写入的兄弟页也算存在：否则相互引用的新页会互相阻塞（循环依赖）
  for (const s of extraSlugs) slugs.add(s);
  return slugs;
}

export async function validateDocument(opts: {
  siteId: string;
  input: DocumentInput;
  skipRelated?: boolean;
  extraSiblings?: string[];
}): Promise<PreparedDocument | ServiceError> {
  const prepared = prepareDocumentPayload(opts.siteId, opts.input);
  if (!prepared.ok) return prepared;
  if (opts.skipRelated) return prepared;

  const slugs = await siblingSlugs(
    opts.siteId,
    opts.input.id,
    opts.input.slug,
    prepared.collection,
    opts.extraSiblings,
  );
  const related = (prepared.parsed as { related?: string[] }).related;
  const missing = missingRelated(related, slugs);
  if (missing.length) {
    return { ok: false, error: `related 不存在：${missing.join(", ")}`, code: "validation" };
  }
  return prepared;
}

export async function listDocuments(opts: {
  siteId: string;
  status?: string;
  collection?: string;
  q?: string;
}) {
  const where: {
    siteId: string;
    status?: string;
    collection?: string;
    OR?: Array<{ title?: { contains: string }; slug?: { contains: string } }>;
  } = { siteId: opts.siteId };
  if (opts.status) where.status = opts.status;
  if (opts.collection) where.collection = opts.collection;
  if (opts.q) {
    where.OR = [{ title: { contains: opts.q } }, { slug: { contains: opts.q } }];
  }
  return prisma.document.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      slug: true,
      title: true,
      collection: true,
      status: true,
      updatedAt: true,
    },
  });
}

const versionInclude = {
  versions: {
    orderBy: { version: "desc" as const },
    select: { id: true, version: true, title: true, status: true, createdAt: true },
  },
};

export async function resolveDocument(siteId: string, slug: string, collection?: string) {
  const docs = collection
    ? [
        await prisma.document.findUnique({
          where: { siteId_collection_slug: { siteId, collection, slug } },
          include: versionInclude,
        }),
      ].filter((doc): doc is NonNullable<typeof doc> => Boolean(doc))
    : await prisma.document.findMany({
        where: { siteId, slug },
        include: versionInclude,
      });
  if (docs.length > 1) {
    return {
      ok: false as const,
      error: `slug 跨集合重复，请指定集合：${docs.map((doc) => doc.collection).join(", ")}`,
      code: "conflict" as const,
    };
  }
  if (!docs.length) return { ok: false as const, error: "文档不存在", code: "not_found" as const };
  return { ok: true as const, doc: docs[0] };
}

export async function getDocumentBySlug(siteId: string, slug: string, collection?: string) {
  const found = await resolveDocument(siteId, slug, collection);
  return found.ok ? found.doc : null;
}

export async function saveDocument(opts: {
  siteId: string;
  actor: string;
  input: DocumentInput;
  dryRun?: boolean;
  extraSiblings?: string[];
}): Promise<{ ok: true; id: string; created: boolean; version: number; dryRun?: boolean } | ServiceError> {
  const prepared = await validateDocument({
    siteId: opts.siteId,
    input: opts.input,
    extraSiblings: opts.extraSiblings,
  });
  if (!prepared.ok) return prepared;

  const slug = String((prepared.parsed as { slug?: string }).slug || opts.input.slug);
  const data = {
    siteId: opts.siteId,
    slug,
    collection: prepared.collection,
    title: opts.input.title,
    body: opts.input.body,
    status: opts.input.status,
    frontmatter: toFrontmatterText(prepared.parsed),
  };

  try {
    if (opts.input.id) {
      const current = await prisma.document.findUnique({ where: { id: opts.input.id } });
      if (!current || current.siteId !== opts.siteId) {
        return { ok: false, error: "文档不存在", code: "not_found" };
      }
      // 审核闸门：只有「草稿 -> 已发布」这一步需要审核通过。
      // 已经在线的页面更新正文不拦（否则内容一改就没法同步），
      // 但会把审核态重置为待审 —— 改过的内容需要复审才能重新发布。
      if (opts.input.status === "PUBLISHED" && current.status !== "PUBLISHED") {
        const gate = await assertPublishable(opts.siteId, opts.input.id, opts.input.title, opts.input.body);
        if (!gate.ok) return { ok: false, error: gate.error, code: gate.code };
      }
      const contentChanged = current.body !== opts.input.body || current.title !== opts.input.title;
      const reviewReset = contentChanged
        ? { reviewStatus: "PENDING", reviewedAt: null, reviewedBy: null }
        : {};
      const last = await prisma.documentVersion.aggregate({
        where: { documentId: opts.input.id },
        _max: { version: true },
      });
      const version = (last._max.version ?? 0) + 1;
      if (opts.dryRun) {
        return { ok: true, id: opts.input.id, created: false, version, dryRun: true };
      }
      await prisma.$transaction([
        prisma.document.update({ where: { id: opts.input.id }, data: { ...data, ...reviewReset } }),
        prisma.documentVersion.create({
          data: {
            documentId: opts.input.id,
            version,
            title: opts.input.title,
            body: opts.input.body,
            status: opts.input.status,
            frontmatter: toFrontmatterText(prepared.parsed),
          },
        }),
        prisma.auditLog.create({
          data: {
            actor: opts.actor,
            action: "update",
            siteId: opts.siteId,
            documentId: opts.input.id,
            detail: `slug=${opts.input.slug} v=${version}`,
          },
        }),
      ]);
      log("info", "doc_update", { siteId: opts.siteId, documentId: opts.input.id, slug: opts.input.slug, actor: opts.actor });
      if (opts.input.status === "PUBLISHED") {
        await revalidatePortal(portalPathsForCollection(prepared.collection));
      }
      return { ok: true, id: opts.input.id, created: false, version };
    }

    if (opts.dryRun) {
      return { ok: true, id: "dry-run", created: true, version: 1, dryRun: true };
    }

    if (opts.input.status === "PUBLISHED") {
      return {
        ok: false,
        error: "新建文档不能直接发布：请先保存草稿，审核通过后再发布",
        code: "validation",
      };
    }

    const created = await prisma.document.create({ data });
    await prisma.documentVersion.create({
      data: {
        documentId: created.id,
        version: 1,
        title: opts.input.title,
        body: opts.input.body,
        status: opts.input.status,
        frontmatter: toFrontmatterText(prepared.parsed),
      },
    });
    await prisma.auditLog.create({
      data: {
        actor: opts.actor,
        action: "create",
        siteId: opts.siteId,
        documentId: created.id,
        detail: `slug=${opts.input.slug}`,
      },
    });
    log("info", "doc_create", { siteId: opts.siteId, documentId: created.id, slug: opts.input.slug, actor: opts.actor });
    // 新建路径已在上方闸门拒绝直接 PUBLISHED，因此这里没有 publish 后的门户刷新分支。
    return { ok: true, id: created.id, created: true, version: 1 };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes("Unique constraint")) {
      return { ok: false, error: "同集合 slug 已存在", code: "conflict" };
    }
    return { ok: false, error: message, code: "unknown" };
  }
}

export async function upsertDocumentBySlug(opts: {
  siteId: string;
  actor: string;
  input: DocumentInput;
  dryRun?: boolean;
  extraSiblings?: string[];
}) {
  const prepared = prepareDocumentPayload(opts.siteId, opts.input);
  if (!prepared.ok) return prepared;
  const slug = String((prepared.parsed as { slug?: string }).slug || opts.input.slug);
  const existing = await prisma.document.findUnique({
    where: {
      siteId_collection_slug: {
        siteId: opts.siteId,
        collection: prepared.collection,
        slug,
      },
    },
    select: { id: true },
  });
  return saveDocument({
    ...opts,
    input: { ...opts.input, id: existing?.id, slug },
  });
}

export async function setDocumentsStatus(opts: {
  siteId: string;
  actor: string;
  ids: string[];
  status: DocumentStatus;
  dryRun?: boolean;
}): Promise<{ ok: true; count: number; dryRun?: boolean } | ServiceError> {
  if (opts.dryRun) {
    const count = await prisma.document.count({
      where: { siteId: opts.siteId, id: { in: opts.ids } },
    });
    return { ok: true, count, dryRun: true };
  }
  if (opts.status === "PUBLISHED") {
    const targets = await prisma.document.findMany({
      where: { siteId: opts.siteId, id: { in: opts.ids } },
      select: { id: true, title: true, body: true },
    });
    for (const target of targets) {
      const gate = await assertPublishable(opts.siteId, target.id, target.title, target.body);
      if (!gate.ok) return { ok: false, error: gate.error, code: gate.code };
    }
  }
  const result = await prisma.document.updateMany({
    where: { siteId: opts.siteId, id: { in: opts.ids } },
    data: { status: opts.status },
  });
  const action =
    opts.status === "PUBLISHED" ? "publish" : opts.status === "ARCHIVED" ? "archive" : "unpublish";
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action,
      siteId: opts.siteId,
      detail: `ids=${opts.ids.join(",")} count=${result.count}`,
    },
  });
  log("info", "doc_status", { siteId: opts.siteId, status: opts.status, count: result.count, actor: opts.actor });
  if (opts.status === "PUBLISHED" || opts.status === "ARCHIVED" || opts.status === "DRAFT") {
    await revalidatePortal(["/", "/articles", "/hub", "/techIP", "/media"]);
  }
  return { ok: true, count: result.count };
}

export async function setDocumentStatusBySlug(opts: {
  siteId: string;
  actor: string;
  slug: string;
  collection?: string;
  status: DocumentStatus;
  dryRun?: boolean;
}) {
  const found = await resolveDocument(opts.siteId, opts.slug, opts.collection);
  if (!found.ok) return found;
  return setDocumentsStatus({ ...opts, ids: [found.doc.id] });
}

export async function deleteDocuments(opts: {
  siteId: string;
  actor: string;
  ids: string[];
  dryRun?: boolean;
}): Promise<{ ok: true; count: number; slugs: string[]; dryRun?: boolean } | ServiceError> {
  const docs = await prisma.document.findMany({
    where: { siteId: opts.siteId, id: { in: opts.ids } },
    select: { id: true, slug: true },
  });
  if (opts.dryRun) {
    return { ok: true, count: docs.length, slugs: docs.map((d) => d.slug), dryRun: true };
  }
  await prisma.document.deleteMany({ where: { siteId: opts.siteId, id: { in: docs.map((d) => d.id) } } });
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "delete",
      siteId: opts.siteId,
      detail: `slugs=${docs.map((d) => d.slug).join(",")}`,
    },
  });
  log("info", "doc_delete", { siteId: opts.siteId, count: docs.length, actor: opts.actor });
  return { ok: true, count: docs.length, slugs: docs.map((d) => d.slug) };
}

export async function deleteDocumentBySlug(opts: {
  siteId: string;
  actor: string;
  slug: string;
  collection?: string;
  dryRun?: boolean;
}) {
  const found = await resolveDocument(opts.siteId, opts.slug, opts.collection);
  if (!found.ok) return found;
  return deleteDocuments({ ...opts, ids: [found.doc.id] });
}

export async function listVersions(siteId: string, slug: string, collection?: string) {
  const found = await resolveDocument(siteId, slug, collection);
  if (!found.ok) return found;
  return {
    ok: true as const,
    documentId: found.doc.id,
    slug: found.doc.slug,
    collection: found.doc.collection,
    versions: found.doc.versions,
  };
}

export async function restoreVersion(opts: {
  siteId: string;
  actor: string;
  documentId: string;
  versionId: string;
  dryRun?: boolean;
}): Promise<{ ok: true; from: number; to: number; dryRun?: boolean } | ServiceError> {
  const doc = await prisma.document.findUnique({ where: { id: opts.documentId } });
  const version = await prisma.documentVersion.findUnique({ where: { id: opts.versionId } });
  if (!doc || doc.siteId !== opts.siteId || !version || version.documentId !== opts.documentId) {
    return { ok: false, error: "版本不存在", code: "not_found" };
  }
  const last = await prisma.documentVersion.aggregate({
    where: { documentId: opts.documentId },
    _max: { version: true },
  });
  const next = (last._max.version ?? 0) + 1;
  if (opts.dryRun) {
    return { ok: true, from: version.version, to: next, dryRun: true };
  }
  await prisma.$transaction([
    prisma.document.update({
      where: { id: opts.documentId },
      data: {
        title: version.title,
        body: version.body,
        status: version.status,
        frontmatter: version.frontmatter,
      },
    }),
    prisma.documentVersion.create({
      data: {
        documentId: opts.documentId,
        version: next,
        title: version.title,
        body: version.body,
        status: version.status,
        frontmatter: version.frontmatter,
      },
    }),
    prisma.auditLog.create({
      data: {
        actor: opts.actor,
        action: "restore",
        siteId: opts.siteId,
        documentId: opts.documentId,
        detail: `from_v=${version.version} to_v=${next}`,
      },
    }),
  ]);
  log("info", "doc_restore", {
    siteId: opts.siteId,
    documentId: opts.documentId,
    from: version.version,
    to: next,
    actor: opts.actor,
  });
  return { ok: true, from: version.version, to: next };
}

export async function restoreVersionBySlug(opts: {
  siteId: string;
  actor: string;
  slug: string;
  collection?: string;
  version: number;
  dryRun?: boolean;
}) {
  const found = await resolveDocument(opts.siteId, opts.slug, opts.collection);
  if (!found.ok) return found;
  const doc = found.doc;
  const target = doc.versions.find((v) => v.version === opts.version);
  if (!target) return { ok: false as const, error: "版本不存在", code: "not_found" as const };
  return restoreVersion({
    siteId: opts.siteId,
    actor: opts.actor,
    documentId: doc.id,
    versionId: target.id,
    dryRun: opts.dryRun,
  });
}
