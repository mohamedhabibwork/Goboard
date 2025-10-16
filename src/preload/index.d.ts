import { ElectronAPI } from '@electron-toolkit/preload'

export interface ClipboardEntry {
  id: number
  content: string
  contentType: 'text' | 'image' | 'file' | 'link' | 'url' | 'color' | 'email' | 'rtf' | 'html' | 'json' | 'code' | 'markdown'
  contentHash: string
  sourceApp: string
  windowTitle: string
  timestamp: number
  isFavorite: number
  size: number
  appIcon?: string
  customTitle?: string
  notes?: string
  copyCount: number
  metadata?: Record<string, unknown>
}

export interface Tag {
  id: number
  name: string
  color?: string
}

export interface LinkMetadata {
  url: string
  title?: string
  description?: string
  image?: string
  domain?: string
  favicon?: string
}

export interface DiscoveredApp {
  name: string
  path?: string
  icon: string
  isRunning: boolean
  copyCount?: number
  lastUsed?: number
}

export interface AppFilterSettings {
  filterMode: 'blacklist' | 'whitelist' | 'smart'
  excludeApps: string[]
  includeApps: string[]
  useRegexPatterns?: boolean
}

export interface MonitorConfig {
  filterMode: 'blacklist' | 'whitelist' | 'smart'
  excludeApps: string[]
  includeApps: string[]
  captureInterval: number
  ignoreDuplicates: boolean
  minContentSize: number
}

export interface AppSettings {
  general: {
    enableMonitoring: boolean
    autoLaunch: boolean
    theme: 'light' | 'dark' | 'system'
    language: string
    showNotifications: boolean
    minimizeToTray: boolean
  }
  storage: {
    databasePath: string
    maxEntries: number
    retentionDays: number
    autoCleanup: boolean
  }
  monitoring: {
    captureInterval: number
    monitorWhenInactive: boolean
    pauseAfterMinutes: number
    ignoreDuplicates: boolean
    minContentSize: number
    filterMode: 'blacklist' | 'whitelist' | 'smart'
    excludeApps: string[]
    includeApps: string[]
  }
  sensitive: {
    warnSensitiveData: boolean
    autoMaskSensitive: boolean
    autoDeleteSensitive: boolean
    sensitiveDeleteAfterHours: number
  }
  window: {
    position: 'center' | 'last' | 'mouse'
    stayOnTop: boolean
    showAnimation: boolean
    rememberSize: boolean
    minWidth: number
    minHeight: number
  }
  appearance: {
    fontSize: number
    itemHeight: number
    iconSize: number
    previewTruncation: number
    timestampFormat: 'relative' | 'absolute'
    compactMode: boolean
  }
  advanced: {
    enableEncryption: boolean
    loggingLevel: 'debug' | 'info' | 'warn' | 'error'
    performanceMode: boolean
    developerTools: boolean
  }
}

export interface KeyboardShortcuts {
  toggleWindow: string
  copyEntry: string
  addFavorite: string
  deleteEntry: string
  searchFocus: string
  pauseResume: string
  openSettings: string
  pasteNext: string
  pastePrevious: string
  formatText: string
}

export type ToastType = 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  message: string
  type: ToastType
  duration: number
}

export interface API {
  // Clipboard entries
  getEntries: (limit?: number, offset?: number) => Promise<ClipboardEntry[]>
  searchEntries: (query: string, limit?: number) => Promise<ClipboardEntry[]>
  getEntriesByType: (contentType: string, limit?: number) => Promise<ClipboardEntry[]>
  getEntriesByTag: (tagId: number, limit?: number) => Promise<ClipboardEntry[]>
  
  // Favorites
  getFavorites: () => Promise<ClipboardEntry[]>
  toggleFavorite: (id: number) => Promise<boolean>
  
  // Tags
  createTag: (name: string, color?: string) => Promise<Tag | null>
  getTags: () => Promise<Tag[]>
  addTagToEntry: (entryId: number, tagId: number) => Promise<boolean>
  removeTagFromEntry: (entryId: number, tagId: number) => Promise<boolean>
  getEntryTags: (entryId: number) => Promise<Tag[]>
  
  // Entry management
  deleteEntry: (id: number) => Promise<boolean>
  deleteEntries: (ids: number[]) => Promise<number>
  updateCustomTitle: (id: number, title: string) => Promise<boolean>
  updateNotes: (id: number, notes: string) => Promise<boolean>
  updateMetadata: (id: number, metadata: Record<string, unknown>) => Promise<boolean>
  
  // Database
  clearOldEntries: (daysOld: number, preserveFavorites?: boolean) => Promise<number>
  rebuildSearchIndex: () => Promise<boolean>
  getStats: () => Promise<{ totalEntries: number; totalSize: number; uniqueApps: number; favoriteCount: number }>
  
  // Clipboard operations
  copyToClipboard: (content: string) => Promise<boolean>
  pasteToActiveApp: (content: string) => Promise<boolean>
  
  // Link metadata
  getLinkMetadata: (url: string) => Promise<LinkMetadata | null>
  cacheLinkMetadata: (metadata: LinkMetadata) => Promise<boolean>
  
  // Monitoring
  startMonitoring: () => Promise<boolean>
  stopMonitoring: () => Promise<boolean>
  pauseMonitoring: () => Promise<boolean>
  resumeMonitoring: () => Promise<boolean>
  getMonitorStatus: () => Promise<{ isRunning: boolean }>
  setMonitorConfig: (config: MonitorConfig) => Promise<boolean>
  
  // App discovery
  discoverRunningApps: () => Promise<DiscoveredApp[]>
  getActiveWindow: () => Promise<{ name: string; title: string } | null>
  
  // Text formatting
  formatText: (text: string, format: 'lowercase' | 'uppercase' | 'capitalize' | 'trim' | 'deduplicate') => Promise<string>
  
  // Events
  onNewEntry: (callback: (entry: ClipboardEntry) => void) => void
  removeNewEntryListener: () => void
  onError: (callback: (error: Error) => void) => void
  removeErrorListener: () => void

  // ============ KEYBOARD SHORTCUTS ============
  getShortcuts: () => Promise<any[]>
  getShortcutsByCategory: (category: string) => Promise<any[]>
  getShortcut: (id: string) => Promise<any | null>
  updateShortcut: (id: string, binding: string) => Promise<boolean>
  validateBinding: (binding: string) => Promise<boolean>
  checkShortcutConflict: (binding: string, excludeId?: string) => Promise<boolean>
  findShortcutConflicts: () => Promise<Record<string, string[]>>
  resetShortcut: (id: string) => Promise<boolean>
  resetAllShortcuts: () => Promise<boolean>
  setShortcutEnabled: (id: string, enabled: boolean) => Promise<boolean>
  getShortcutStats: () => Promise<{ registered: number; total: number; conflicts: number }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
