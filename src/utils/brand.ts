/**
 * 品牌工具（纯逻辑，无 store/浏览器 API 运行时依赖，便于单测）。
 * useSiteName 组合式封装见 src/composables/useSiteName.ts。
 */

/** 后台未配置品牌名（或加载失败）时的统一兜底品牌名。本人拍板：默认 "DS AI"。 */
export const FALLBACK_SITE_NAME = 'DS AI'

/** 用品牌名替换文案里的 {site} 占位符。 */
export function formatSiteName(template: string, siteName: string) {
  return template.replaceAll('{site}', siteName)
}

/** 文档标题：配置了品牌名用品牌名，否则回落默认；空页面标题或旧静态默认标题（index.html 的 DS AI）时由品牌完全接管，不拼接。 */
export function resolveDocumentTitle(pageTitle: string, siteName: string) {
  const brand = siteName || FALLBACK_SITE_NAME
  return pageTitle && pageTitle !== brand && pageTitle !== FALLBACK_SITE_NAME ? `${pageTitle} | ${brand}` : brand
}

/** 应用品牌资产：favicon 跟随 siteLogoUrl（空值时保留静态默认 favicon）。 */
export function applyBrandAssets(siteLogoUrl: string) {
  if (typeof document === 'undefined') return
  if (!siteLogoUrl) return
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  if (link.getAttribute('href') !== siteLogoUrl) {
    link.setAttribute('href', siteLogoUrl)
  }
}
