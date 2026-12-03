# 已确认的设计决策

> 仅记录经本人明确拍板的长期有效约定；每条须注明日期与出处。

- **2026-12-02 · 三端构建命令与包管理器保持分离**：根目录与 `server/` 用 `npm`，`admin/` 用 `pnpm`，修改代码与依赖时不混用包管理器，保持与 `.github/workflows/build.yml` 一致。[来源: build.yml]
- **2026-12-03 · 品牌统一为 "DaoSheng AI"**：浏览器标签页默认标题、index.html 静态描述、未配置 siteName 时的全站兜底均用 "DaoSheng AI"；品牌名统一读后台设置 `settings.siteName`，logo 跟随 `siteLogoUrl`，客服外链跟随 `supportUrl`。刷新瞬间先显示默认标题、catalog 加载后切换为配置品牌名属正常现象，不作缺陷处理。
- **2026-12-03 · 彻底去上游化（方案②②，E+D 档）**：管理端 `views/daosheng/`、`api/daosheng/`、`locales/daosheng.ts`、`utils/daosheng/`、路由名/i18n 命名空间/组件名/CSS 类全部由 xinyue 重命名（git mv 保留历史）；内置能力 ID（Assistant/ToolDefinition/WebSearchChannel 存量 17 行）经迁移 `20261203140000_daosheng_capability_ids` 重命名为 `daosheng_*`，外键均 ON UPDATE CASCADE 自动级联，启动补齐逻辑按新 ID upsert 无重复；Docker 项目名 `daoshengai`（容器名 `daoshengai-*`）、10 个数据卷 `{{SECRET_q8nyhpzo}}`（数据逐卷搬迁）、数据库/角色 `flux_studio`/`flux` → `daosheng`（ALTER RENAME，数据保留）、env `DAOSHENG_HTTP_PORT/BIND/INSTALL_TOKEN/DIR/REPO`、包名 `daosheng-ai`/`daosheng-server`、nginx 变量 `$daosheng_forwarded_proto`、备份/恢复脚本 pg_dump 参数同步。GitHub 仓库名仍为 `xinyueai`，作为独立产品发布前需改名（旧 URL 自动重定向）。
- **2026-12-03 · 服务端品牌默认值与可见文案同步收敛为 "DaoSheng AI"**：schema 的 siteName/smtpFromName 默认值、幂等迁移（20261203120000_dao_sheng_ai_brand）、site-content 兜底文案、支付产品名、办公导出页眉与文档元数据、Agent 执行器提示词、提示词库来源/作者名、抓取 UA 一并改为 DaoSheng AI 或读配置。
