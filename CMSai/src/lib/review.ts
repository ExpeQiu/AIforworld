import { fileHash } from "@/lib/services/content-check";

export type ReviewStatus = "PENDING" | "APPROVED" | "REJECTED";

/**
 * 内容指纹：标题 + 正文。
 * 刻意不含 frontmatter —— frontmatter 的序列化顺序在 import 与 upsert 两条路径不同，
 * 纳入指纹会把「同一篇内容」误判成「审核后又被改过」。
 */
export function computeContentHash(title: string, body: string): string {
  return fileHash([title, body].join("\n"));
}

/**
 * 库内正文是否处于「已审通过且之后没再变过」。
 * approvedHash 为空 = 存量文档（审核模型上线前就已发布），视为已审通过。
 */
export function isReviewApproved(doc: {
  reviewStatus: string;
  approvedHash: string | null;
  title: string;
  body: string;
}): boolean {
  if (doc.reviewStatus !== "APPROVED") return false;
  if (!doc.approvedHash) return true;
  return doc.approvedHash === computeContentHash(doc.title, doc.body);
}

/** 库内正文相对「上次批准的指纹」是否已变化 */
export function changedSinceReview(doc: {
  approvedHash: string | null;
  title: string;
  body: string;
}): boolean {
  if (!doc.approvedHash) return false;
  return doc.approvedHash !== computeContentHash(doc.title, doc.body);
}

/**
 * 一次「内容进来」之后，审核态应该是什么。
 *
 * prevHash = 变更前的正文指纹（存量文档没有 approvedHash 基线时，用库里的旧正文算），
 * nextHash = 变更后的正文指纹。
 *
 * - 内容没变      -> 维持原审核态；
 * - 内容变了      -> 回到待审（需要复审）；
 * - 被驳回且内容没再变 -> 维持驳回，不反复送审。
 */
export function nextReviewStatus(
  existing: { reviewStatus: string; approvedHash: string | null },
  prevHash: string,
  nextHash: string
): ReviewStatus {
  const baseline = existing.approvedHash ?? prevHash;
  if (baseline !== nextHash) return "PENDING";
  if (existing.approvedHash) return "APPROVED";
  if (existing.reviewStatus === "APPROVED") return "APPROVED";
  if (existing.reviewStatus === "REJECTED") return "REJECTED";
  return "PENDING";
}