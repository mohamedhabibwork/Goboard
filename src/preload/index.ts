import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// Custom APIs for renderer
const api = {
  // Database methods
  getEntries: (limit?: number, offset?: number) => ipcRenderer.invoke('db:get-entries', limit, offset),
  searchEntries: (query: string, limit?: number) => ipcRenderer.invoke('db:search-entries', query, limit),
  getEntriesByType: (contentType: string, limit?: number) => ipcRenderer.invoke('db:get-entries-by-type', contentType, limit),
  getFavorites: () => ipcRenderer.invoke('db:get-favorites'),
  toggleFavorite: (id: number) => ipcRenderer.invoke('db:toggle-favorite', id),
  updateNotes: (id: number, notes: string) => ipcRenderer.invoke('db:update-notes', id, notes),
  deleteEntry: (id: number) => ipcRenderer.invoke('db:delete-entry', id),
  clearOldEntries: (daysOld: number) => ipcRenderer.invoke('db:clear-old-entries', daysOld),
  rebuildSearchIndex: () => ipcRenderer.invoke('db:rebuild-search-index'),
  
  // Clipboard methods
  copyToClipboard: (content: string) => ipcRenderer.invoke('clipboard:copy', content),
  
  // Monitor control
  startMonitoring: () => ipcRenderer.invoke('monitor:start'),
  stopMonitoring: () => ipcRenderer.invoke('monitor:stop'),
  getMonitorStatus: () => ipcRenderer.invoke('monitor:status'),
  setMonitorConfig: (config: any) => ipcRenderer.invoke('monitor:set-config', config),
  getMonitorConfig: () => ipcRenderer.invoke('monitor:get-config'),
  
  // App discovery
  getActiveWindow: () => ipcRenderer.invoke('app:get-active-window'),
  discoverRunningApps: () => ipcRenderer.invoke('app:discover-running'),
  
  // Event listeners
  onNewEntry: (callback: (entry: any) => void) => {
    ipcRenderer.on('clipboard:new-entry', (_event, entry) => callback(entry))
  },
  removeNewEntryListener: () => {
    ipcRenderer.removeAllListeners('clipboard:new-entry')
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
