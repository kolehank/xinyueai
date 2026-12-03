-- 品牌统一：默认品牌名与存量遗留品牌（DS AI / Xinyue AI）全部收敛为 DaoSheng AI。
-- 兼容已应用 20261203050000_default_site_name_ds_ai 的库，也兼容仍含旧品牌的库。

ALTER TABLE "SystemSetting"
  ALTER COLUMN "siteName" SET DEFAULT 'DaoSheng AI',
  ALTER COLUMN "smtpFromName" SET DEFAULT 'DaoSheng AI';

-- 只覆写仍为旧品牌默认值的列；管理员已自定义的站点名（如后台已改为 DaoSheng AI）不受影响。
UPDATE "SystemSetting"
SET "siteName" = 'DaoSheng AI', "updatedAt" = CURRENT_TIMESTAMP
WHERE "siteName" IN ('DS AI', 'Xinyue AI');

UPDATE "SystemSetting"
SET "smtpFromName" = 'DaoSheng AI', "updatedAt" = CURRENT_TIMESTAMP
WHERE "smtpFromName" IN ('DS AI', 'Xinyue AI');

-- CMS 法律与品牌页面正文中残留的旧品牌名替换为新品牌名（标题/摘要/正文）。
UPDATE "ContentPage"
SET
  "title" = REPLACE(REPLACE("title", 'Xinyue AI', 'DaoSheng AI'), 'DS AI', 'DaoSheng AI'),
  "summary" = REPLACE(REPLACE("summary", 'Xinyue AI', 'DaoSheng AI'), 'DS AI', 'DaoSheng AI'),
  "contentHtml" = REPLACE(REPLACE("contentHtml", 'Xinyue AI', 'DaoSheng AI'), 'DS AI', 'DaoSheng AI'),
  "updatedAt" = CURRENT_TIMESTAMP
WHERE "title" LIKE '%Xinyue AI%' OR "title" LIKE '%DS AI%'
   OR "summary" LIKE '%Xinyue AI%' OR "summary" LIKE '%DS AI%'
   OR "contentHtml" LIKE '%Xinyue AI%' OR "contentHtml" LIKE '%DS AI%';