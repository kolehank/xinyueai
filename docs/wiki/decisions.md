# 已确认的设计决策

> 仅记录经本人明确拍板的长期有效约定；每条须注明日期与出处。

- **2026-12-02 · 三端构建命令与包管理器保持分离**：根目录与 `server/` 用 `npm`，`admin/` 用 `pnpm`，修改代码与依赖时不混用包管理器，保持与 `.github/workflows/build.yml` 一致。[来源: build.yml]
- **2026-12-03 · 用户端默认品牌名统一为 "DS AI"**：浏览器标签页默认标题、未配置 siteName 时的全站兜底均用 "DS AI"；品牌名统一读后台设置 `settings.siteName`，logo 跟随 `siteLogoUrl`，客服外链跟随 `supportUrl`。不写死 "Xinyue AI"。刷新瞬间先显示默认标题、catalog 加载后切换为配置品牌名属正常现象，不作缺陷处理。[来源: GitHub · xinyueai #4 spec.approved 拍板决策 + manual:7860]
- **2026-12-03 · 服务端品牌默认值与可见文案同步改 "DS AI"**：issue #4 原规格禁止改 server/，经本人 2026-12-03 卡片批示（card:22 选项 1）授权扩大范围：schema 的 siteName/smtpFromName 默认值、幂等迁移、site-content 兜底文案、支付产品名、办公导出页眉与文档元数据、Agent 执行器提示词、提示词库来源/作者名一并改为 DS AI 或读配置；抓取 UA、`X-Xinyue-*` 请求头、`xinyue-*` 存储键等内部标识保持不变。[来源: card:22]
