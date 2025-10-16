import { ipcMain, BrowserWindow } from 'electron'
import { dbManager } from './database'
import { clipboardMonitor } from './clipboardMonitor'
import { getActiveWindow, discoverRunningApps } from './appDiscovery'

export function setupIpcHandlers(mainWindow: BrowserWindow): void {
  // Window controls
  ipcMain.on('window:minimize', () => {
    mainWindow.minimize()
  })

  ipcMain.on('window:maximize', () => {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize()
    } else {
      mainWindow.maximize()
    }
  })

  ipcMain.on('window:close', () => {
    mainWindow.close()
  })

  // Get clipboard entries
  ipcMain.handle('db:get-entries', async (_, limit?: number, offset?: number) => {
    return dbManager.getEntries(limit, offset)
  })

  // Search entries
  ipcMain.handle('db:search-entries', async (_, query: string, limit?: number) => {
    return dbManager.searchEntries(query, limit)
  })

  // Get entries by type
  ipcMain.handle('db:get-entries-by-type', async (_, contentType: string, limit?: number) => {
    return dbManager.getEntriesByType(contentType, limit)
  })

  // Get favorites
  ipcMain.handle('db:get-favorites', async () => {
    return dbManager.getFavorites()
  })

  // Toggle favorite
  ipcMain.handle('db:toggle-favorite', async (_, id: number) => {
    return dbManager.toggleFavorite(id)
  })

  // Update notes
  ipcMain.handle('db:update-notes', async (_, id: number, notes: string) => {
    return dbManager.updateNotes(id, notes)
  })

  // Delete entry
  ipcMain.handle('db:delete-entry', async (_, id: number) => {
    return dbManager.deleteEntry(id)
  })

  // Clear old entries
  ipcMain.handle('db:clear-old-entries', async (_, daysOld: number) => {
    return dbManager.clearOldEntries(daysOld)
  })

  // Rebuild search index
  ipcMain.handle('db:rebuild-search-index', async () => {
    return dbManager.rebuildSearchIndex()
  })

  // Copy to clipboard
  ipcMain.handle('clipboard:copy', async (_, content: string) => {
    const { clipboard } = require('electron')
    clipboard.writeText(content)
    return true
  })

  // Monitor control
  ipcMain.handle('monitor:start', async () => {
    clipboardMonitor.start((entry) => {
      // Broadcast new entry to renderer
      const windows = BrowserWindow.getAllWindows()
      windows.forEach(win => {
        win.webContents.send('clipboard:new-entry', entry)
      })
    })
    return true
  })

  ipcMain.handle('monitor:stop', async () => {
    clipboardMonitor.stop()
    return true
  })

  ipcMain.handle('monitor:status', async () => {
    return {
      isRunning: clipboardMonitor.isRunning()
    }
  })

  ipcMain.handle('monitor:set-config', async (_, config: Partial<any>) => {
    clipboardMonitor.setConfig(config)
    return true
  })

  ipcMain.handle('monitor:get-config', async () => {
    return clipboardMonitor.getConfig()
  })

  // App discovery
  ipcMain.handle('app:get-active-window', async () => {
    return await getActiveWindow()
  })

  ipcMain.handle('app:discover-running', async () => {
    return await discoverRunningApps()
  })

  console.log('IPC handlers set up')
}
