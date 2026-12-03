# 已确认的设计决策

> 仅记录经本人明确拍板的长期有效约定；每条须注明日期与出处。

- **2026-12-02 · 三端构建命令与包管理器保持分离**：根目录与 `server/` 用 `npm`，`admin/` 用 `pnpm`，修改代码与依赖时不混用包管理器，保持与 `.github/workflows/build.yml` 一致。[来源: build.yml]
- **2026-12-03 · 品牌统一为 "DaoSheng AI"**：浏览器标签页默认标题、index.html 静态描述、未配置 siteName 时的全站兜底均用 "DaoSheng AI"；品牌名统一读后台设置 `settings.siteName`，logo 跟随 `siteLogoUrl`，客服外链跟随 `supportUrl`。刷新瞬间先显示默认标题、catalog 加载后切换为配置品牌名属正常现象，不作缺陷处理。
- **2026-12-03 · 内部标识统一去品牌化（方案②）**：CSRF 校验头改为 `X-Daosheng-Request`、Worker 协议头改为 `X-Daosheng-Task-Id`、webhook 签名头改为 `X-Daosheng-Signature`/`X-Daosheng-Alert-Signature`、OAuth 流程 cookie 改为 `daosheng_*`、localStorage 键/前端事件总线/画布拖拽 MIME 改为 `daosheng:` 前缀（`xinyue:settings`/`xinyue:auth-session` 保留无感迁移兼容）。S3 生命周期规则 ID 改为 `daosheng-*` 且旧 `xinyue-*` 规则视为受管一并收敛。`flux_session` 会话 cookie、`flux_studio` 数据库、Docker 卷名 `xinyue_*`、迁移目录名保持不变（部署级标识，改名等于重建环境）。
- **2026-12-03 · 服务端品牌默认值与可见文案同步收敛为 "DaoSheng AI"**：schema 的 siteName/smtpFromName 默认值、幂等迁移（20261203120000_dao_sheng_ai_brand）、site-content 兜底文案、支付产品名、办公导出页眉与文档元数据、Agent 执行器提示词、提示词库来源/作者名、抓取 UA 一并改为 DaoSheng AI 或读配置。
