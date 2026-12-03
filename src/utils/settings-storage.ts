const SETTINGS_STORAGE_KEY = 'daosheng:settings'
/** 历史品牌存储键：升级后无感迁移，旧键读取后复制到新键并删除。 */
const LEGACY_SETTINGS_STORAGE_KEY = 'xinyue:settings'

export interface PendingSettingsSync {
  appearance?: string
  language?: string
  changedAt?: number
}

export interface StoredSettings extends Record<string, unknown> {
  appearance?: string
  language?: string
  notifications?: boolean
  rememberModel?: boolean
  style?: string
  detail?: string
  replyLanguage?: string
  customInstructions?: string
  nickname?: string
  occupation?: string
  bio?: string
  useMemory?: boolean
  referenceChats?: boolean
  chatHistoryEnabled?: boolean
  trainingOptOut?: boolean
  temporaryChatDefault?: boolean
  dataRetentionDays?: number
  shareUsageAnalytics?: boolean
  onboarded?: boolean
  pendingServerSync?: PendingSettingsSync
}

export function readStoredSettings(): StoredSettings {
  try {
    let raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (raw === null) {
      // 首次升级：迁移历史品牌键，避免用户主题/语言/引导状态丢失
      raw = localStorage.getItem(LEGACY_SETTINGS_STORAGE_KEY)
      if (raw !== null) {
        localStorage.setItem(SETTINGS_STORAGE_KEY, raw)
        localStorage.removeItem(LEGACY_SETTINGS_STORAGE_KEY)
      }
    }
    const value: unknown = JSON.parse(raw || '{}')
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value as StoredSettings
      : {}
  } catch {
    return {}
  }
}

export function writeStoredSettings(settings: object): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
  } catch {
    // Storage can be unavailable in private browsing or when the quota is full.
  }
}

export function updateStoredSettings(
  update: (current: StoredSettings) => StoredSettings,
): StoredSettings {
  const next = update(readStoredSettings())
  writeStoredSettings(next)
  return next
}
