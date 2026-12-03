-- 内置能力 ID 去上游品牌化：Assistant/ToolDefinition/WebSearchChannel 的存量行
-- 主键从 xinyue_* 前缀统一重命名为 daosheng_*，与代码内 preset ID 对齐。
-- 相关外键（AssistantTool/ToolCallAudit/AgentTask 等）均为 ON UPDATE CASCADE，
-- 父表主键重命名自动级联子表，无需手工更新外键列。
-- 启动补齐逻辑（ensureDefaultCapabilityPresets 等）按新 ID upsert，重命名后不会再创建重复记录。

UPDATE "Assistant"
SET "id" = REPLACE("id", 'xinyue_', 'daosheng_')
WHERE "id" LIKE 'xinyue\_%';

UPDATE "ToolDefinition"
SET "id" = REPLACE("id", 'xinyue_', 'daosheng_')
WHERE "id" LIKE 'xinyue\_%';

UPDATE "WebSearchChannel"
SET "id" = REPLACE("id", 'xinyue_', 'daosheng_')
WHERE "id" LIKE 'xinyue\_%';
