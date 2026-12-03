<template>
  <NConfigProvider :theme="naiveTheme" :theme-overrides="themeOverrides">
    <NMessageProvider>
      <RouterView />
    </NMessageProvider>
  </NConfigProvider>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { NConfigProvider, NMessageProvider, darkTheme, type GlobalThemeOverrides } from 'naive-ui'
import { useRoute } from 'vue-router'
import { readStoredSettings } from './utils/settings-storage'
import { applyBrandAssets, FALLBACK_SITE_NAME, resolveDocumentTitle, resolveMetaDescription } from './utils/brand'
import { useCatalogStore } from './stores/catalog'

const systemThemeQuery = window.matchMedia('(prefers-color-scheme: light)')

function resolveStudioTheme(): 'light' | 'dark' {
  const appearance = readStoredSettings().appearance
  if (appearance === '浅色' || appearance === 'light') return 'light'
  if (appearance === '深色' || appearance === 'dark') return 'dark'
  return systemThemeQuery.matches ? 'light' : 'dark'
}

function applyStudioTheme() {
  const theme = resolveStudioTheme()
  if (document.documentElement.dataset.studioTheme !== theme) {
    document.documentElement.dataset.studioTheme = theme
  }
}

applyStudioTheme()

const themeName = ref(document.documentElement.dataset.studioTheme)
let themeObserver: MutationObserver | undefined
onMounted(() => {
  themeObserver = new MutationObserver(() => {
    themeName.value = document.documentElement.dataset.studioTheme ?? 'dark'
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-studio-theme'] })
  systemThemeQuery.addEventListener('change', applyStudioTheme)
})
onBeforeUnmount(() => {
  themeObserver?.disconnect()
  systemThemeQuery.removeEventListener('change', applyStudioTheme)
})
const naiveTheme = computed(() => (themeName.value === 'light' ? null : darkTheme))

// 品牌名与 logo 统一由这里驱动：catalog 每次加载完成都会重新求值，
// 标签页标题跟随 settings.siteName，favicon 跟随 settings.siteLogoUrl。
const catalog = useCatalogStore()
const route = useRoute()
const siteName = computed(() => catalog.settings.siteName || FALLBACK_SITE_NAME)
watch(
  () => [siteName.value, catalog.settings.siteLogoUrl, route.meta.title, catalog.loaded] as const,
  () => {
    const pageTitle = String(route.meta.title || '').trim()
    document.title = resolveDocumentTitle(pageTitle, siteName.value)
    applyBrandAssets(catalog.settings.siteLogoUrl)
    const metaDescription = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (metaDescription) {
      metaDescription.setAttribute('content', resolveMetaDescription(metaDescription.getAttribute('content') || '', catalog.settings.siteName))
    }
  },
  { immediate: true },
)

const themeOverrides = computed<GlobalThemeOverrides>(() => ({
  common: {
    primaryColor: '#4d6bfe',
    primaryColorHover: '#3d5bee',
    primaryColorPressed: '#2f4bdb',
    borderRadius: '8px',
    fontFamily:
      'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  },
}))
</script>
