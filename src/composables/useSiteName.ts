import { computed } from 'vue'
import { useCatalogStore } from '../stores/catalog'
import { FALLBACK_SITE_NAME } from '../utils/brand'

/** 全站品牌名：统一读 settings.siteName，空值回落 FALLBACK_SITE_NAME。 */
export function useSiteName() {
  const catalog = useCatalogStore()
  return computed(() => catalog.settings.siteName || FALLBACK_SITE_NAME)
}
