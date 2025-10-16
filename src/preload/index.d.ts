import { ElectronAPI } from '@electron-toolkit/preload'

export interface ClipboardEntry {
  id: number
  content: string
  contentType: string
  contentHash: string
  sourceApp: string
  windowTitle: string
  timestamp: number
  isFavorite: number
  size: number
  appIcon?: string
  notes?: string
  copyCount: number
}

export interface API {
  getEntries: (limit?: number, offset?: number) => Promise<ClipboardEntry[]>
  searchEntries: (query: string, limit?: number) => Promise<ClipboardEntry[]>
  getEntriesByType: (contentType: string, limit?: number) => Promise<ClipboardEntry[]>
  getFavorites: () => Promise<ClipboardEntry[]>
  toggleFavorite: (id: number) => Promise<boolean>
  deleteEntry: (id: number) => Promise<boolean>
  clearOldEntries: (daysOld: number) => Promise<number>
  copyToClipboard: (content: string) => Promise<boolean>
  startMonitoring: () => Promise<boolean>
  stopMonitoring: () => Promise<boolean>
  getMonitorStatus: () => Promise<boolean>
  onNewEntry: (callback: (entry: ClipboardEntry) => void) => void
  removeNewEntryListener: () => void
  discoverRunningApps: () => Promise<DiscoveredApp[]>
  updateNotes: (id: number, notes: string) => boolean
  setMonitorConfig: (config: any) => Promise<boolean>
  rebuildSearchIndex: () => Promise<boolean>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: API
  }
}
