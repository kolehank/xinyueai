import assert from 'node:assert/strict'
import test from 'node:test'
import { FALLBACK_SITE_NAME, formatSiteName, resolveDocumentTitle } from '../../src/utils/brand.ts'

test('默认品牌名为本人拍板的 DS AI', () => {
  assert.equal(FALLBACK_SITE_NAME, 'DS AI')
})

test('catalog 空设置不再硬编码旧品牌名，品牌字段默认空串', async () => {
  // 直接读源码断言，避免为单测引入 pinia/浏览器环境
  const { readFile } = await import('node:fs/promises')
  const source = await readFile(new URL('../../src/stores/catalog.ts', import.meta.url), 'utf8')
  const emptySettingsMatch = source.match(/const emptySettings: PublicCatalogSettings = \{([\s\S]*?)\n\}/)
  assert.ok(emptySettingsMatch, 'emptySettings 声明应存在')
  assert.match(emptySettingsMatch[1], /siteName: ''/)
  assert.match(emptySettingsMatch[1], /siteLogoUrl: ''/)
  assert.match(emptySettingsMatch[1], /supportUrl: ''/)
  assert.doesNotMatch(emptySettingsMatch[1], /Xinyue/)
  assert.doesNotMatch(source, /Xinyue AI/)
})

test('服务端品牌默认值为拍板的 DS AI（本人 2026-12-03 授权扩大到 server/）', async () => {
  const { readFile } = await import('node:fs/promises')
  const schema = await readFile(new URL('../../server/prisma/schema.prisma', import.meta.url), 'utf8')
  assert.match(schema, /siteName\s+String\s+@default\("DS AI"\)/)
  assert.match(schema, /smtpFromName\s+String\s+@default\("DS AI"\)/)
  assert.doesNotMatch(schema, /Xinyue AI/)
  const migration = await readFile(new URL('../../server/prisma/migrations/20261203050000_default_site_name_ds_ai/migration.sql', import.meta.url), 'utf8')
  // 幂等且互不干扰：两列各自独立 UPDATE，只覆写仍为旧默认值的列，管理员自定义品牌不受影响
  assert.match(migration, /SET "siteName" = 'DS AI'[\s\S]*?WHERE "siteName" = 'Xinyue AI'/)
  assert.match(migration, /SET "smtpFromName" = 'DS AI'[\s\S]*?WHERE "smtpFromName" = 'Xinyue AI'/)
  // WHERE 子句不得再用 OR 连接两列（避免连带覆写管理员已自定义的另一列）
  const whereClauses = migration.match(/WHERE[^\n]*/g) || []
  assert.ok(whereClauses.length >= 2)
  for (const clause of whereClauses) assert.doesNotMatch(clause, /\sOR\s/)
  const siteContent = await readFile(new URL('../../server/src/providers/site-content.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(siteContent, /Xinyue/)
})

test('formatSiteName 替换全部 {site} 占位符', () => {
  assert.equal(formatSiteName('登录 {site}', '示例站'), '登录 示例站')
  assert.equal(formatSiteName('{site} 的 {site} 协议', '示例站'), '示例站 的 示例站 协议')
  assert.equal(formatSiteName('无占位符', '示例站'), '无占位符')
})

test('resolveDocumentTitle 拼接页面标题与品牌名', () => {
  assert.equal(resolveDocumentTitle('对话', 'DS AI'), '对话 | DS AI')
  assert.equal(resolveDocumentTitle('', 'DS AI'), 'DS AI')
  // 落地页 meta.title 即品牌名时不重复拼接
  assert.equal(resolveDocumentTitle('DS AI', 'DS AI'), 'DS AI')
  // 落地页无页面标题或仍是 index.html 的静态默认标题时，配置的自有品牌完全接管（拍板决策）
  assert.equal(resolveDocumentTitle('', 'MyCompany'), 'MyCompany')
  assert.equal(resolveDocumentTitle('DS AI', 'MyCompany'), 'MyCompany')
})

test('resolveDocumentTitle 空品牌名回落默认，不输出空白标题', () => {
  assert.equal(resolveDocumentTitle('对话', ''), `对话 | ${FALLBACK_SITE_NAME}`)
  assert.equal(resolveDocumentTitle('', ''), FALLBACK_SITE_NAME)
})

