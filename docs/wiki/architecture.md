# DaoSheng AI 架构与验证边界

- **定位**：自托管一站式 AI 工作站平台（多模型网关 + 计费/订阅/支付 + Vue 3 用户端 + NestJS API + 管理后台 + 可选 Python 图片工具 Worker）。[来源: RESEARCH.md, package.json]
- **默认分支**：`main`（当前 origin 为 `kolehank/xinyueai`，上游对齐源为 `qiantingwl/xinyueai`）。品牌全面更名为 DaoSheng AI 后，仓库在独立产品发布前应迁移到自己的 GitHub 组织/仓库。

## 三端模块结构（修改须注意包边界）
1. **用户端（根目录）**：Vue 3.5 + Vite 7 + Pinia + Vue Flow（`src/`、`package.json`），使用 `npm` 管理依赖。[来源: package.json, build.yml]
2. **API 服务端（`server/`）**：NestJS 12 + Fastify + BullMQ/Redis + Prisma 6（PostgreSQL 17），使用 `npm --prefix server` 管理依赖与 Prisma 客户端生成。[来源: server/package.json, build.yml]
3. **管理后台（`admin/`）**：Art Design Pro（Vue 3 + ESLint + Prettier + Stylelint），**使用 `pnpm --dir admin` 管理依赖与构建**。[来源: admin/package.json, build.yml]
4. **单元测试与 E2E**：单元测试位于 `tests/unit/*.test.ts`（`npm run test:unit`）；E2E 使用 Playwright（`playwright.config.ts`）。[来源: package.json, RESEARCH.md]

## 构建与验证命令（对齐 `.github/workflows/build.yml`）
- 依赖准备（新建隔离 worktree 时必需）：`npm ci`、`npm --prefix server ci`、`pnpm --dir admin install --frozen-lockfile`、`npm --prefix server run prisma:generate`。[来源: build.yml]
- 硬验证清单：
  - `npm run test:unit`
  - `npm run audit:ui-actions`
  - `pnpm --dir admin lint`
  - `npm run build`
  - `npm run server:build`
  - `npm run admin:build`
- 提交检查注意：CI 末尾会跑 `git diff --check`，禁止留下多余行尾空格或冲突标记。[来源: build.yml]
