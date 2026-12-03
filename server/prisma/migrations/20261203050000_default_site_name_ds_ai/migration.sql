ALTER TABLE "SystemSetting"
  ALTER COLUMN "siteName" SET DEFAULT 'DS AI',
  ALTER COLUMN "smtpFromName" SET DEFAULT 'DS AI';

-- 拆成两条独立 UPDATE：只覆写仍为旧默认值的列，避免 OR 条件把管理员已自定义的另一列一并改写。
UPDATE "SystemSetting"
SET "siteName" = 'DS AI', "updatedAt" = CURRENT_TIMESTAMP
WHERE "siteName" = 'Xinyue AI';

UPDATE "SystemSetting"
SET "smtpFromName" = 'DS AI', "updatedAt" = CURRENT_TIMESTAMP
WHERE "smtpFromName" = 'Xinyue AI';
