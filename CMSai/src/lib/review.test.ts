import { describe, expect, it } from "vitest";
import {
  changedSinceReview,
  computeContentHash,
  isReviewApproved,
  nextReviewStatus,
} from "@/lib/review";

describe("审核模型", () => {
  it("内容指纹只由标题与正文决定，frontmatter 变化不影响", () => {
    expect(computeContentHash("T", "B")).toBe(computeContentHash("T", "B"));
    expect(computeContentHash("T", "B")).not.toBe(computeContentHash("T", "B2"));
    expect(computeContentHash("T2", "B")).not.toBe(computeContentHash("T", "B"));
  });

  it("已审通过且内容未变 -> 仍是已审", () => {
    const hash = computeContentHash("T", "B");
    expect(isReviewApproved({ reviewStatus: "APPROVED", approvedHash: hash, title: "T", body: "B" })).toBe(true);
  });

  it("已审通过但正文变了 -> 不再算已审", () => {
    const hash = computeContentHash("T", "B");
    expect(isReviewApproved({ reviewStatus: "APPROVED", approvedHash: hash, title: "T", body: "B2" })).toBe(false);
    expect(changedSinceReview({ approvedHash: hash, title: "T", body: "B2" })).toBe(true);
  });

  it("待审 / 被驳回 -> 不算已审", () => {
    const hash = computeContentHash("T", "B");
    expect(isReviewApproved({ reviewStatus: "PENDING", approvedHash: hash, title: "T", body: "B" })).toBe(false);
    expect(isReviewApproved({ reviewStatus: "REJECTED", approvedHash: hash, title: "T", body: "B" })).toBe(false);
  });

  it("存量文档（无指纹基线）视为已审，不阻塞既有发布", () => {
    expect(isReviewApproved({ reviewStatus: "APPROVED", approvedHash: null, title: "T", body: "B" })).toBe(true);
    expect(changedSinceReview({ approvedHash: null, title: "T", body: "B" })).toBe(false);
  });

  it("导入后审核态：内容与上次批准一致则保持已审，否则回到待审", () => {
    const hash = computeContentHash("T", "B");
    expect(nextReviewStatus({ reviewStatus: "APPROVED", approvedHash: hash }, hash, hash)).toBe("APPROVED");
    expect(nextReviewStatus({ reviewStatus: "APPROVED", approvedHash: hash }, hash, "other")).toBe("PENDING");
    expect(nextReviewStatus({ reviewStatus: "PENDING", approvedHash: null }, hash, hash)).toBe("PENDING");
  });

  it("存量文档没有基线时，用旧正文算出基线：内容没变就不要求复审", () => {
    const oldHash = computeContentHash("T", "OLD");
    expect(nextReviewStatus({ reviewStatus: "APPROVED", approvedHash: null }, oldHash, oldHash)).toBe("APPROVED");
    expect(nextReviewStatus({ reviewStatus: "APPROVED", approvedHash: null }, oldHash, "NEW")).toBe("PENDING");
  });
});
