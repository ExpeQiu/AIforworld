import { prisma } from "@/lib/prisma";
import { log } from "@/lib/logger";
import { changedSinceReview, computeContentHash, isReviewApproved, type ReviewStatus } from "@/lib/review";

export type ReviewDocRow = {
  id: string;
  slug: string;
  collection: string;
  title: string;
  body: string;
  frontmatter: string;
  status: string;
  reviewStatus: string;
  approvedHash: string | null;
  reviewedAt: Date | null;
  reviewedBy: string | null;
  reviewNote: string | null;
  updatedAt: Date;
};

const selectDoc = {
  id: true,
  slug: true,
  collection: true,
  title: true,
  body: true,
  frontmatter: true,
  status: true,
  reviewStatus: true,
  approvedHash: true,
  reviewedAt: true,
  reviewedBy: true,
  reviewNote: true,
  updatedAt: true,
} as const;

/** 待审核清单：从未审过、或审过之后内容又变了 */
export async function listPendingReview(opts: { siteId: string; limit?: number }) {
  const docs = await prisma.document.findMany({
    where: { siteId: opts.siteId, status: { not: "ARCHIVED" } },
    orderBy: { updatedAt: "desc" },
    select: selectDoc,
  });
  return docs
    .map((doc) => ({
      ...doc,
      approved: isReviewApproved(doc),
      changedSinceReview: changedSinceReview(doc),
      currentHash: computeContentHash(doc.title, doc.body),
    }))
    .filter((doc) => !doc.approved)
    .slice(0, opts.limit ?? 100);
}

/** 审核通过：固化当前内容指纹 */
export async function approveDocument(opts: {
  siteId: string;
  slug: string;
  collection?: string;
  actor: string;
  note?: string;
}): Promise<{ ok: true; slug: string; reviewStatus: ReviewStatus } | { ok: false; error: string; code: "validation" | "not_found" }> {
  const doc = await prisma.document.findFirst({
    where: { siteId: opts.siteId, slug: opts.slug, ...(opts.collection ? { collection: opts.collection } : {}) },
    select: selectDoc,
  });
  if (!doc) return { ok: false, error: "文档不存在", code: "not_found" };
  const hash = computeContentHash(doc.title, doc.body);
  await prisma.document.update({
    where: { id: doc.id },
    data: {
      reviewStatus: "APPROVED",
      approvedHash: hash,
      reviewedAt: new Date(),
      reviewedBy: opts.actor,
      reviewNote: opts.note ?? null,
    },
  });
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "review-approve",
      siteId: opts.siteId,
      documentId: doc.id,
      detail: "slug=" + doc.slug,
    },
  });
  log("info", "review_approve", { siteId: opts.siteId, slug: doc.slug, actor: opts.actor });
  return { ok: true, slug: doc.slug, reviewStatus: "APPROVED" };
}

/** 审核驳回 */
export async function rejectDocument(opts: {
  siteId: string;
  slug: string;
  collection?: string;
  actor: string;
  note?: string;
}): Promise<{ ok: true; slug: string; reviewStatus: ReviewStatus } | { ok: false; error: string; code: "validation" | "not_found" }> {
  const doc = await prisma.document.findFirst({
    where: { siteId: opts.siteId, slug: opts.slug, ...(opts.collection ? { collection: opts.collection } : {}) },
    select: { id: true, slug: true },
  });
  if (!doc) return { ok: false, error: "文档不存在", code: "not_found" };
  await prisma.document.update({
    where: { id: doc.id },
    data: {
      reviewStatus: "REJECTED",
      approvedHash: null,
      reviewedAt: new Date(),
      reviewedBy: opts.actor,
      reviewNote: opts.note ?? null,
    },
  });
  await prisma.auditLog.create({
    data: {
      actor: opts.actor,
      action: "review-reject",
      siteId: opts.siteId,
      documentId: doc.id,
      detail: "slug=" + doc.slug + " note=" + (opts.note ?? ""),
    },
  });
  log("info", "review_reject", { siteId: opts.siteId, slug: doc.slug, actor: opts.actor });
  return { ok: true, slug: doc.slug, reviewStatus: "REJECTED" };
}

/**
 * 发布闸门：只有「已审核通过且审核后内容没再变」的文档才能置为 PUBLISHED。
 * 新建文档没有审核记录，不能直接发布。
 */
export async function assertPublishable(
  siteId: string,
  id: string | undefined,
  title: string,
  body: string,
): Promise<{ ok: true } | { ok: false; error: string; code: "validation" | "not_found" }> {
  if (!id) {
    return { ok: false, error: "新建文档不能直接发布：请先保存草稿，审核通过后再发布", code: "validation" };
  }
  const doc = await prisma.document.findUnique({
    where: { id },
    select: { slug: true, title: true, body: true, reviewStatus: true, approvedHash: true },
  });
  if (!doc) return { ok: false, error: "文档不存在", code: "not_found" };
  if (doc.reviewStatus !== "APPROVED") {
    return {
      ok: false,
      error: doc.slug + " 尚未审核通过（当前 " + doc.reviewStatus + "），请先执行 review approve",
      code: "validation",
    };
  }
  // 存量文档（审核模型上线前就已发布）没有内容基线：approvedHash 为空时无法判定
  // 「审完之后是否又改过」，此时只认审核状态。
  if (doc.approvedHash) {
    if (doc.approvedHash !== computeContentHash(doc.title, doc.body)) {
      return { ok: false, error: doc.slug + " 审核后内容已变更，需重新审核", code: "validation" };
    }
    if (doc.approvedHash !== computeContentHash(title, body)) {
      return { ok: false, error: doc.slug + " 待发布内容与已审核内容不一致，需重新审核", code: "validation" };
    }
  }
  return { ok: true };
}
