-- CMSai 审核模型：加法迁移（只加列/索引 + 存量回填，不删不改既有正文）
-- 2026-11-29
PRAGMA foreign_keys=OFF;
BEGIN;

-- 1) 审核状态：PENDING 待审 / APPROVED 已审通过 / REJECTED 已驳回
ALTER TABLE documents ADD COLUMN reviewStatus TEXT NOT NULL DEFAULT 'PENDING';

-- 2) 审核留痕
ALTER TABLE documents ADD COLUMN reviewedAt DATETIME;
ALTER TABLE documents ADD COLUMN reviewedBy TEXT;
ALTER TABLE documents ADD COLUMN reviewNote TEXT;

-- 3) 审核通过时的内容指纹；用于判定「审核后内容是否又变过」
ALTER TABLE documents ADD COLUMN approvedHash TEXT;

CREATE INDEX IF NOT EXISTS documents_siteId_reviewStatus_idx ON documents(siteId, reviewStatus);

-- 4) 存量回填：已发布的文档视为「已审核通过」（它们本来就在线上），
--    未发布的保持 PENDING。这样审核闸门只拦新内容，不会把存量站点全部锁死。
UPDATE documents SET reviewStatus = 'APPROVED' WHERE status = 'PUBLISHED';

COMMIT;
