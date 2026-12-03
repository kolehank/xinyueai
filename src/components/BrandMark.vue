<template>
  <RouterLink :to="to" class="brand-mark" :class="{ 'brand-mark--dark': dark, 'brand-mark--compact': compact }">
    <img v-if="catalog.settings.siteLogoUrl" class="brand-mark__icon" :src="catalog.settings.siteLogoUrl" :alt="siteName" />
    <span v-else class="brand-mark__icon">{{ siteName.charAt(0) || 'X' }}</span>
    <span v-if="!compact" class="brand-mark__name">{{ siteName }}</span>
  </RouterLink>
</template>

<script setup lang="ts">
import { useCatalogStore } from '../stores/catalog'
import { useSiteName } from '../composables/useSiteName'

withDefaults(
  defineProps<{
    to?: string
    dark?: boolean
    compact?: boolean
  }>(),
  {
    to: '/',
    dark: false,
    compact: false,
  }
)

const catalog = useCatalogStore()
const siteName = useSiteName()
</script>
