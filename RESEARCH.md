# Xinyue AI 调研报告

> 调研日期：2026-10-11（代码核验）· 2026-12-02（实际部署验证，见文末附录）· 档位：完成度评估 · 仓库：本地 `/Users/huangke/source2027/xinyueai`（版本 1.2.0，59 次提交，最新提交 2026-10-11）

## 结论

**完成度很高，可以作为自托管 AI 工作站直接部署使用**——前提是接受它"开箱无模型"的设计（必须自己配置至少一个上游模型渠道），并注意 **仓库根目录没有 LICENSE 文件** 这一许可风险。代码规模约 5.3 万行（前端 2.4 万 + 后端 2.8 万），116 个数据库模型、89 个单元测试 + 7 个 Playwright E2E，README 声称的功能全部能在代码中找到对应实现，未发现虚假宣传项。**但实际部署验证发现 1.2.0 的全新安装流程存在三个必踩 bug（锁文件不同步、Dockerfile 漏拷共享模块、重复迁移），需先修复才能装上**，修复过程见附录 A；修完后主流程、Web 安全门、计费架杸及抠图 Worker 均实测跑通。

## 一句话定位

一个可自托管、面向"给团队/客户卖 AI 服务"场景的一站式平台：多模型对话 + 图片/视频生成 + 无限画布 + PPT/文档/表格导出 + 订阅计费 + 完整管理后台，Docker 一条命令装好。

## 核心特色（与同类差异）

- **不是一个 ChatGPT 套壳，而是一个"运营型"平台**：内置模型网关（渠道优先级/权重/健康检查/冷却熔断，`server/src/providers/provider-health.service.ts:21-22` 有指数退避熔断实现）、Token 计费流水、套餐订阅、优惠兑换码、支付渠道（易支付 MD5 协议 + Stripe，`server/src/payments/payments.service.ts:273,362`）、审核/客服/告警/审计后台。
- **BYOK 双轨**：管理员配公共渠道，用户也可自带 Key 并发现/导入模型（`server/src/providers/user-credentials.controller.ts:86-95`）。
- **办公输出是真导出**：PPTX/DOCX/XLSX 服务端生成（`server/src/workspace/office-export.service.ts`），不是浏览器打印。
- **图片能力可选本地化**：FastAPI Worker 抠图用 rembg（`workers/image-tools/app.py:17`）；擦除/扩图/超分明确标注"未通过发布认证，默认关闭"，没有吹已完成。
- **安全姿态超出同类平均线**：ComfyUI 网关只允许管理员审核过的工作流（`workers/comfyui-gateway/README.md`）、CHANGELOG 记录了依赖漏洞清零、常量时间比较、备份不打包明文 env 等细节。

## 逐项核验表

| README 声称 | 代码证据 | 结论 |
| --- | --- | --- |
| 多协议模型网关（OpenAI/Anthropic/Gemini/NewAPI/Sub2API/Pollinations/Local Worker） | `server/src/providers/providers.service.ts:315-327` 预置 12+ 渠道类型 | ✅ 实现且比 README 列的还多（xAI/DeepSeek/百炼/火山/OpenRouter/LiteLLM/Ollama） |
| 健康检查、冷却熔断、失败切换 | `provider-health.service.ts:15-41`，连续失败 ≥3 次指数冷却（上限 300s） | ✅ |
| BYOK + 私有路由 | `user-credentials.controller.ts`，凭证级健康/统计字段 | ✅ |
| 5 套聊天皮肤（gpt/doubao/qianwen/kimi/jixing） | `src/stores/catalog.ts:18,61,100` | ✅ |
| 12 内置助手 | `server/src/workspace/default-capability-presets.ts:3-123`，数出恰好 12 个 | ✅ |
| 14 预装技能 7 类 | `server/src/plugins/default-skill-presets.ts`，flowchart→translate-localize 恰好 14 个，7 个分类 | ✅ |
| PPT/文档/表格导出 | `server/src/workspace/office-export.service.ts` + `server/src/exports/`（BullMQ processor） | ✅ |
| 支付/订阅/兑换码 | `server/src/payments/`（易支付+Stripe）、`server/src/subscriptions/`，含并发兑换码测试 | ✅ |
| 无限画布 Vue Flow | `package.json` 依赖 + `tests/unit/canvas-*.test.ts` 3 个测试 | ✅ |
| 可选图片 Worker（rembg 抠图） | `workers/image-tools/app.py`，Token 鉴权、任务锁、结果清理齐全 | ✅ |
| IOPaint/Real-ESRGAN 尚未认证 | `workers/iopaint`、`workers/realesrgan` 目录存在，README 如实标注默认关闭 | ✅ 诚实披露 |
| Docker 一键安装 | `install.sh:9-152`：Docker 检查、密钥生成、端口冲突递增、一次性 INSTALL_TOKEN | ⚠️ 流程存在，但 1.2.0 全新安装因锁文件不同步、Dockerfile 漏拷共享模块、重复迁移三个 bug 必然失败（见附录 A），本地已修复后跑通 |
| 外部技能市场默认关闭 | `EXTERNAL_SKILL_MARKET_ENABLED`，代码默认关 | ✅ |

**未完成信号**：全库 grep `TODO/FIXME/not implemented` 只命中 5 处，且全是"项目步骤状态枚举"的合法字段值（如 `src/types.ts:166`），不是未完成代码。这在同等规模项目里非常罕见。

## 运行环境核验

- **必需**：Docker 24+ / Compose v2（install.sh 第 9-10 行强制检查）；Node 20.19+、pnpm 10（本地开发）。
- **必需配置**：无任何模型 Key 时无法对话——README 明确"没有健康渠道时返回不可用错误，不会用演示回复代替"，这是特性不是缺陷，但部署后第一步必须去后台配渠道。
- **生成密钥**：安装脚本自动生成 `SESSION_SECRET`、`CREDENTIAL_ENCRYPTION_KEY`、`INSTALL_TOKEN`、`LOCAL_WORKER_TOKEN`，无需手工准备。
- **数据库**：PostgreSQL 17 + Redis 7，131 个 Prisma 迁移，schema 完整。
- **图片 Worker / ComfyUI / IOPaint 均为可选 profile**，不装不影响主流程。

## 风险与边界（常被误解的点）

1. **没有 LICENSE 是最大的问题**。根目录仅有 `admin/LICENSE`（Art Design Pro 的 MIT），根 package.json 无 license 字段。README 和 `docs/OPEN_SOURCE_AND_REFERENCES.md` 通篇讲许可证边界，唯独没给本项目自己的许可证。**当前法律状态 = "源码可见但默认版权保留"，商用/二次分发前必须先向作者确认**。若你打算基于它做产品，这是第一优先级要解决的事。
2. **易支付渠道走 MD5 签名**（`payments.service.ts:362`）——是易支付协议本身的限制，CHANGELOG 1.2.0 已加商户密钥最小长度校验缓解，但做支付业务时要清楚这个协议强度。
3. **单人/小团队项目特征明显**：59 次提交集中在 2026-09 下旬至 10 月，作者是主要贡献者；CHANGELOG 与提交质量很高，但长期维护持续性待观察。首发于 LINUX DO 社区，社区反馈渠道在那里。
4. **聊天皮肤名字只是布局命名**：README 已声明"gpt/doubao/qianwen/kimi/jixing 不代表与对应厂商合作"，不要误读为官方对接。
5. **需实测项**：多用户并发下的计费对账、大画布性能、真实上游渠道的流式稳定性——单测覆盖了逻辑，但真实负载只有跑了才知道。其中安装链路已于 2026-12-02 实测：确认存在必踩 bug（附录 A），其余主流程正常。
6. **站点名称设置只覆盖部分界面**：标签页标题、登录页、落地页硬编码 "Xinyue AI"（附录 A.3），对外运营前若要统一品牌需改造这些硬编码点。

## 学习借鉴价值

- **计费链路设计值得抄**：价格快照、预留（reservation）、对账、不可变流水的组合在 `server/src/billing/` 里落得很完整，配套 `token-quota-reservation.test.ts`、`billing-reconciliation.test.ts` 等测试，是做"按 Token 卖服务"的现成参考实现。
- **安全边界测试写法**：`tests/unit/security-boundaries-p0.test.ts`、`public-endpoint-policy.test.ts`、`safe-url.test.ts` 展示了如何把"公开接口不泄露内部字段"变成可回归的断言。
- **技能即 Prompt 工程**：`default-skill-presets.ts` 每个技能就是结构化的 instruction + outputRequirements，含单文件 HTML 输出约束（"360-1280px 可读、不引外部 CDN"），可直接借鉴到自己的 Agent 技能体系。

## 落地路径（投入从低到高）

| 方式 | 做法 | 前置条件 | 能得到 |
| --- | --- | --- | --- |
| ① 直接自用 | `./install.sh` → `/install` 创建管理员 → 后台配 1 个渠道 | 一台 Linux/macOS 服务器 + Docker | 完整个人/小团队 AI 工作站 |
| ② 对外运营 | ① + 配置订阅套餐、支付渠道（易支付或 Stripe）、公告/审核 | 支付商户资质；注意 LICENSE 问题 | 可收费的 AI 服务站点 |
| ③ 二次开发 | 本地开发链路（`npm ci && npm run setup:dev && npm run dev`）+ 131 个迁移的 Prisma 模型上扩展 | Node 20+/pnpm 10；先解决许可证 | 定制化平台（新 Provider、新技能、新导出格式均有清晰接入点） |

---

## 附录 A：实际部署验证（2026-12-02）

在实际机器（Docker 24 + Compose v2，macOS）上完整走了一遍安装，**主结论修正：README 的"一条命令安装"在 1.2.0 全新环境跑不通**，修掉三个上游 bug 后成功启动。这组发现值得反馈给作者。

### A.1 安装路径上的三个必踩 bug（均已本地修复）

1. **`server/package-lock.json` 与 `package.json` 失同步**：缺 `chokidar@5.0.0`/`readdirp@5.1.1` 条目，Docker 构建 `npm ci` 直接报错。已重新生成锁文件（npm 顺带把两个包写进了 `server/package.json` 的直接依赖）。
2. **前端 Dockerfile 漏拷跨端共享模块**：`src/utils/sidebar-nav.ts` 和管理端 `admin/src/utils/xinyue/sidebar-nav.ts` 都引用 `server/src/common/sidebar-nav.ts`，但构建阶段没 COPY `server/`，类型解析全部失败（TS2307 及其连带的十几个 TS7006）。已在该 Dockerfile 的两个构建阶段各补一行 `COPY server/src/common/sidebar-nav.ts ...`。
3. **重复迁移导致全新数据库初始化必失败**：`20260814090000` 与 `20260816190000` 两个迁移文件内容完全相同（同一批 `sidebar` 列加两遍）；`20260816191000` 整体是 `20260813080000`+`20260813180000` 的重复（ProjectMember/ProjectSkillVersion 重复建表），唯一增量是 `ProjectMember.role` 列。已改为幂等/只保留增量列。

### A.2 部署后的两个坑

- **端口自动递增导致 `WEB_ORIGIN` 不匹配**：8080 被占用时安装脚本自动改用 8081，但 `.env.production` 里 `WEB_ORIGIN=http://localhost` 不带端口——带登录 Cookie 的写请求全部被 CSRF 来源校验拦截（`server/src/main.ts:53`，返回"请求来源校验失败"）。改为 `WEB_ORIGIN=http://localhost:8081` 后恢复。**换端口/域名/HTTPS 时必须同步改这个值**。
- **`uploads-init` 容器显示 Exited 是正常的**：一次性初始化任务（建上传目录、设属主），退出码 0 即成功，backend 以 `service_completed_successfully` 依赖它，不要误判为故障。

### A.3 站点名称设置的生效范围

设置保存与后端分发均正常（`/v1/catalog/settings` 实测返回新站名），但**只有少数界面读这个配置**：工作区侧栏、聊天首页大标题、欢迎引导（需刷新页面，SPA 每会话只拉一次）。以下位置硬编码 "Xinyue AI"，改设置永远不会变：浏览器标签页标题（`index.html:25`、`src/router.ts:96`）、登录页（`LoginPage.vue:19,178`）、落地页多处（`LandingPage.vue`）。这是上游设计现状，二开时需要统一改造。

### A.4 支付渠道中的"易支付"

不是某一家支付公司，而是彩虹易支付（郑州追梦网络科技的开源免签约聚合支付系统）带起来的一套协议：`submit.php` 下单 + `pid` 商户 ID + MD5 签名 + `notify_url` 回调，与项目实现完全吻合（`payments.service.ts:362-365`）。互联网上的"XX易支付"绝大多数是个人用这套源码部署的平台，跑路/克扣/风控风险高。源码参考：https://github.com/maajiko/Epay 、https://github.com/Blokura/Epay 。认真运营建议用项目原生支持的 Stripe，或自建易支付+正规商户号。

### A.5 Local Worker（图片工具）验证

- **定位**：`Xinyue Local Worker` 不是 OpenAI 兼容的大模型渠道，而是接本地图像处理算法（rembg 抠图、IOPaint 擦除/扩图、Real-ESRGAN 超分、ComfyUI 工作流）的专用通道，走 `docs/WORKER_PROTOCOL.md` 协议，执行链路是生成任务队列而非对话流（`image-generation.runner.ts:78`）。
- **启用状态**：5 个工具卡片（抠图/擦除/标记改图/扩图/变清晰）预置且对全体用户可见（`20260813193100_default_image_tools`），但 Worker 服务全部挂在可选 profile 上默认不启动——入口在、后端不在，未部署时用户点击会失败。配置权仅管理员（BYOK 被禁止，`providers.service.ts:667`），主机需在 `LOCAL_WORKER_ALLOWED_HOSTS` 白名单。
- **"未通过发布认证"的含义**：作者自定的发布门槛（依赖审查、`pip check`、漏洞扫描、推理验收）。iopaint 1.6.0 锁死的旧版 FastAPI/Pillow 与安全基线冲突；realesrgan 锁定的 BasicSR 在新版 PyTorch 镜像上会调用已删除的 torchvision 模块（启用即报错）且有上游安全公告。**image-tools（rembg）是唯一通过验收可生产使用的**。
- **硬件要求**：三个 Worker 默认 CPU 推理，不强制 GPU。rembg 轻量（2 核/2GB 够）；iopaint（lama）建议 4 核/8GB；超分 CPU 慢但可用。磁盘预留 5-10GB（首次下载模型 + 7 天结果缓存）。GPU 可选但需自换 CUDA 镜像自验；ComfyUI 则实际必须 NVIDIA GPU（8GB 显存起步）。
- **端到端实测通过**：`--profile image-tools` 启动后，健康检查、能力发现（返回 `rembg`）、令牌鉴权（无令牌 401）均正常；向 `/v1/process` 发送白底红色圆形测试图，返回透明背景 PNG（四角 alpha=0、主体 alpha=255），抠图功能完整可用。首次调用自动下载 u2net 模型到 `xinyue_worker_models` 卷。
- **待办**：管理后台还需创建 LOCAL_WORKER 渠道（`http://image-worker:8080` + `LOCAL_WORKER_TOKEN` 令牌）、绑定路由和价格后，用户端工具才真正可用。

---

*报告主体基于代码静态核验；附录 A 基于实际部署验证。关键论断均附 `file:line` 可自行复核。*
