/**
 * 品牌工具（纯逻辑，无 store/浏览器 API 运行时依赖，便于单测）。
 * useSiteName 组合式封装见 src/composables/useSiteName.ts。
 */

/** 后台未配置品牌名（或加载失败）时的统一兜底品牌名。默认 "DaoSheng AI"。 */
export const FALLBACK_SITE_NAME = 'DaoSheng AI'

/** 文档标题：配置了品牌名用品牌名，否则回落默认；空页面标题或旧静态默认标题（index.html 的 DaoSheng AI）时由品牌完全接管，不拼接。 */
export function resolveDocumentTitle(pageTitle: string, siteName: string) {
  const brand = siteName || FALLBACK_SITE_NAME
  return pageTitle && pageTitle !== brand && pageTitle !== FALLBACK_SITE_NAME ? `${pageTitle} | ${brand}` : brand
}

/** meta[name=description] 开头若仍是 index.html 静态默认标题 "DaoSheng AI"，替换为配置的品牌名；品牌名为空时保持原样。 */
export function resolveMetaDescription(content: string, siteName: string) {
  const brand = siteName.trim()
  if (!brand || brand === FALLBACK_SITE_NAME) return content
  return content.replace(/^DaoSheng AI/, brand)
}

/** 应用品牌资产：favicon 跟随 siteLogoUrl（空值时还原/保留静态默认 favicon）。 */
export function applyBrandAssets(siteLogoUrl: string) {
  if (typeof document === 'undefined') return
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!siteLogoUrl) {
    // 还原 index.html 的静态默认 favicon（首次执行时记录），避免被历史自定义 logo 残留
    if (link && defaultFaviconHref !== null) {
      if (link.getAttribute('href') !== defaultFaviconHref) link.setAttribute('href', defaultFaviconHref)
    }
    return
  }
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }
  if (defaultFaviconHref === null) defaultFaviconHref = link.getAttribute('href')
  if (link.getAttribute('href') !== siteLogoUrl) {
    link.setAttribute('href', siteLogoUrl)
  }
}

/** 模块级记录 index.html 静态默认 favicon 的 href；首次 applyBrandAssets 执行时捕获，null 表示尚未执行。 */
let defaultFaviconHref: string | null = null
