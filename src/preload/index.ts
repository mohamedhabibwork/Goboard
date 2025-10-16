import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // ============ CLIPBOARD ENTRIES ============
  getEntries: (limit?: number, offset?: number) => ipcRenderer.invoke('db:get-entries', limit, offset),
  searchEntries: (query: string, limit?: number) => ipcRenderer.invoke('db:search-entries', query, limit),
  getEntriesByType: (contentType: string, limit?: number) => ipcRenderer.invoke('db:get-entries-by-type', contentType, limit),
  getEntriesByTag: (tagId: number, limit?: number) => ipcRenderer.invoke('db:get-entries-by-tag', tagId, limit),
  
  // ============ FAVORITES ============
  getFavorites: () => ipcRenderer.invoke('db:get-favorites'),
  toggleFavorite: (id: number) => ipcRenderer.invoke('db:toggle-favorite', id),
  
  // ============ TAGS ============
  createTag: (name: string, color?: string) => ipcRenderer.invoke('db:create-tag', name, color),
  getTags: () => ipcRenderer.invoke('db:get-tags'),
  addTagToEntry: (entryId: number, tagId: number) => ipcRenderer.invoke('db:add-tag-to-entry', entryId, tagId),
  removeTagFromEntry: (entryId: number, tagId: number) => ipcRenderer.invoke('db:remove-tag-from-entry', entryId, tagId),
  getEntryTags: (entryId: number) => ipcRenderer.invoke('db:get-entry-tags', entryId),
  
  // ============ ENTRY MANAGEMENT ============
  updateCustomTitle: (id: number, customTitle: string) => ipcRenderer.invoke('db:update-custom-title', id, customTitle),
  updateNotes: (id: number, notes: string) => ipcRenderer.invoke('db:update-notes', id, notes),
  updateMetadata: (id: number, metadata: Record<string, unknown>) => ipcRenderer.invoke('db:update-metadata', id, metadata),
  deleteEntry: (id: number) => ipcRenderer.invoke('db:delete-entry', id),
  deleteEntries: (ids: number[]) => ipcRenderer.invoke('db:delete-entries', ids),
  
  // ============ DATABASE UTILITIES ============
  clearOldEntries: (daysOld: number, preserveFavorites?: boolean) => ipcRenderer.invoke('db:clear-old-entries', daysOld, preserveFavorites),
  rebuildSearchIndex: () => ipcRenderer.invoke('db:rebuild-search-index'),
  getStats: () => ipcRenderer.invoke('db:get-stats'),
  
  // ============ LINK METADATA ============
  getLinkMetadata: (url: string) => ipcRenderer.invoke('db:get-link-metadata', url),
  cacheLinkMetadata: (metadata: any) => ipcRenderer.invoke('db:cache-link-metadata', metadata),
  
  // ============ CLIPBOARD OPERATIONS ============
  copyToClipboard: (content: string) => ipcRenderer.invoke('clipboard:copy', content),
  pasteToActiveApp: (content: string) => ipcRenderer.invoke('clipboard:paste-to-app', content),
  getClipboardContent: () => ipcRenderer.invoke('clipboard:get-content'),
  
  // ============ TEXT FORMATTING ============
  formatText: (text: string, format: 'lowercase' | 'uppercase' | 'capitalize' | 'trim' | 'deduplicate') => 
    ipcRenderer.invoke('text:format', text, format),
  mergeTexts: (texts: string[], separator?: string) => ipcRenderer.invoke('text:merge', texts, separator),
  splitText: (text: string, separator?: string) => ipcRenderer.invoke('text:split', text, separator),
  
  // ============ MONITORING ============
  startMonitoring: () => ipcRenderer.invoke('monitor:start'),
  stopMonitoring: () => ipcRenderer.invoke('monitor:stop'),
  pauseMonitoring: () => ipcRenderer.invoke('monitor:pause'),
  resumeMonitoring: () => ipcRenderer.invoke('monitor:resume'),
  getMonitorStatus: () => ipcRenderer.invoke('monitor:status'),
  setMonitorConfig: (config: any) => ipcRenderer.invoke('monitor:set-config', config),
  getMonitorConfig: () => ipcRenderer.invoke('monitor:get-config'),
  
  // ============ APP DISCOVERY ============
  getActiveWindow: () => ipcRenderer.invoke('app:get-active-window'),
  discoverRunningApps: () => ipcRenderer.invoke('app:discover-running'),
  
  // ============ FILE OPERATIONS ============
  selectDirectory: () => ipcRenderer.invoke('file:select-directory'),
  selectFile: () => ipcRenderer.invoke('file:select-file'),
  selectFiles: () => ipcRenderer.invoke('file:select-files'),
  
  // ============ KEYBOARD SHORTCUTS ============
  getShortcuts: () => ipcRenderer.invoke('shortcuts:get-all'),
  getShortcutsByCategory: (category: string) => ipcRenderer.invoke('shortcuts:get-by-category', category),
  getShortcut: (id: string) => ipcRenderer.invoke('shortcuts:get', id),
  updateShortcut: (id: string, binding: string) => ipcRenderer.invoke('shortcuts:update', id, binding),
  validateBinding: (binding: string) => ipcRenderer.invoke('shortcuts:validate-binding', binding),
  checkShortcutConflict: (binding: string, excludeId?: string) => ipcRenderer.invoke('shortcuts:check-conflict', binding, excludeId),
  findShortcutConflicts: () => ipcRenderer.invoke('shortcuts:find-conflicts'),
  resetShortcut: (id: string) => ipcRenderer.invoke('shortcuts:reset', id),
  resetAllShortcuts: () => ipcRenderer.invoke('shortcuts:reset-all'),
  setShortcutEnabled: (id: string, enabled: boolean) => ipcRenderer.invoke('shortcuts:set-enabled', id, enabled),
  getShortcutStats: () => ipcRenderer.invoke('shortcuts:get-stats'),
  
  // ============ EVENT LISTENERS ============
  onNewEntry: (callback: (entry: any) => void) => {
    ipcRenderer.on('clipboard:new-entry', (_event, entry) => callback(entry))
  },
  removeNewEntryListener: () => {
    ipcRenderer.removeAllListeners('clipboard:new-entry')
  },
  onError: (callback: (error: Error) => void) => {
    ipcRenderer.on('app:error', (_event, error) => callback(error))
  },
  removeErrorListener: () => {
    ipcRenderer.removeAllListeners('app:error')
  }
}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}
