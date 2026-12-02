-- 2026-12-02 本地修复：本迁移原始内容与 20260813080000 / 20260813180000 完全重复，
-- 在全新数据库上会因 "ProjectMember already exists" 失败。唯一增量是 ProjectMember.role 列。
ALTER TABLE "ProjectMember" ADD COLUMN IF NOT EXISTS "role" TEXT NOT NULL DEFAULT 'MEMBER';
