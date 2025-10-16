import { ipcMain, BrowserWindow, clipboard, dialog } from 'electron'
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

  // ============ CLIPBOARD ENTRIES ============
  ipcMain.handle('db:get-entries', async (_, limit?: number, offset?: number) => {
    return dbManager.getEntries(limit, offset)
  })

  ipcMain.handle('db:search-entries', async (_, query: string, limit?: number) => {
    return dbManager.searchEntries(query, limit)
  })

  ipcMain.handle('db:get-entries-by-type', async (_, contentType: string, limit?: number) => {
    return dbManager.getEntriesByType(contentType, limit)
  })

  ipcMain.handle('db:get-entries-by-tag', async (_, tagId: number, limit?: number) => {
    return dbManager.getEntriesByTag(tagId, limit)
  })

  // ============ FAVORITES ============
  ipcMain.handle('db:get-favorites', async () => {
    return dbManager.getFavorites()
  })

  ipcMain.handle('db:toggle-favorite', async (_, id: number) => {
    return dbManager.toggleFavorite(id)
  })

  // ============ TAGS ============
  ipcMain.handle('db:create-tag', async (_, name: string, color?: string) => {
    return dbManager.createTag(name, color)
  })

  ipcMain.handle('db:get-tags', async () => {
    return dbManager.getTags()
  })

  ipcMain.handle('db:add-tag-to-entry', async (_, entryId: number, tagId: number) => {
    return dbManager.addTagToEntry(entryId, tagId)
  })

  ipcMain.handle('db:remove-tag-from-entry', async (_, entryId: number, tagId: number) => {
    return dbManager.removeTagFromEntry(entryId, tagId)
  })

  ipcMain.handle('db:get-entry-tags', async (_, entryId: number) => {
    return dbManager.getEntryTags(entryId)
  })

  // ============ ENTRY MANAGEMENT ============
  ipcMain.handle('db:update-custom-title', async (_, id: number, customTitle: string) => {
    return dbManager.updateCustomTitle(id, customTitle)
  })

  ipcMain.handle('db:update-notes', async (_, id: number, notes: string) => {
    return dbManager.updateNotes(id, notes)
  })

  ipcMain.handle('db:update-metadata', async (_, id: number, metadata: Record<string, unknown>) => {
    return dbManager.updateMetadata(id, metadata)
  })

  ipcMain.handle('db:delete-entry', async (_, id: number) => {
    return dbManager.deleteEntry(id)
  })

  ipcMain.handle('db:delete-entries', async (_, ids: number[]) => {
    return dbManager.deleteEntries(ids)
  })

  ipcMain.handle('db:clear-old-entries', async (_, daysOld: number, preserveFavorites?: boolean) => {
    return dbManager.clearOldEntries(daysOld, preserveFavorites !== false)
  })

  // ============ DATABASE UTILITIES ============
  ipcMain.handle('db:rebuild-search-index', async () => {
    return dbManager.rebuildSearchIndex()
  })

  ipcMain.handle('db:get-stats', async () => {
    return dbManager.getStats()
  })

  // ============ LINK METADATA ============
  ipcMain.handle('db:get-link-metadata', async (_, url: string) => {
    return dbManager.getLinkMetadata(url)
  })

  ipcMain.handle('db:cache-link-metadata', async (_, metadata: any) => {
    return dbManager.cacheLinkMetadata(metadata)
  })

  // ============ CLIPBOARD OPERATIONS ============
  ipcMain.handle('clipboard:copy', async (_, content: string) => {
    try {
      clipboard.writeText(content)
      return true
    } catch (error) {
      console.error('Error copying to clipboard:', error)
      return false
    }
  })

  ipcMain.handle('clipboard:paste-to-app', async (_, content: string) => {
    try {
      clipboard.writeText(content)
      // Note: Actual paste-to-app implementation requires accessibility APIs
      // This is platform-specific and would need implementation per platform
      return true
    } catch (error) {
      console.error('Error pasting to app:', error)
      return false
    }
  })

  ipcMain.handle('clipboard:get-content', async () => {
    try {
      return clipboard.readText()
    } catch (error) {
      console.error('Error reading clipboard:', error)
      return ''
    }
  })

  // ============ TEXT FORMATTING ============
  ipcMain.handle('text:format', async (_, text: string, format: string) => {
    switch (format) {
      case 'lowercase':
        return text.toLowerCase()
      case 'uppercase':
        return text.toUpperCase()
      case 'capitalize':
        return text
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
          .join(' ')
      case 'trim':
        return text.trim()
      case 'deduplicate':
        return [...new Set(text.split('\n'))].join('\n')
      default:
        return text
    }
  })

  ipcMain.handle('text:merge', async (_, texts: string[], separator = '\n') => {
    return texts.join(separator)
  })

  ipcMain.handle('text:split', async (_, text: string, separator = '\n') => {
    return text.split(separator).filter((line: string) => line.trim().length > 0)
  })

  // ============ MONITORING ============
  ipcMain.handle('monitor:start', async () => {
    clipboardMonitor.start((entry) => {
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

  ipcMain.handle('monitor:set-config', async (_, config: any) => {
    clipboardMonitor.setConfig(config)
    return true
  })

  ipcMain.handle('monitor:get-config', async () => {
    return clipboardMonitor.getConfig()
  })

  ipcMain.handle('monitor:pause', async () => {
    clipboardMonitor.stop()
    return true
  })

  ipcMain.handle('monitor:resume', async () => {
    clipboardMonitor.start((entry) => {
      const windows = BrowserWindow.getAllWindows()
      windows.forEach(win => {
        win.webContents.send('clipboard:new-entry', entry)
      })
    })
    return true
  })

  // ============ APP DISCOVERY ============
  ipcMain.handle('app:get-active-window', async () => {
    return await getActiveWindow()
  })

  ipcMain.handle('app:discover-running', async () => {
    return await discoverRunningApps()
  })

  // ============ FILE OPERATIONS ============
  ipcMain.handle('file:select-directory', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    })
    return result.filePaths[0] || null
  })

  ipcMain.handle('file:select-file', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile']
    })
    return result.filePaths[0] || null
  })

  ipcMain.handle('file:select-files', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openFile', 'multiSelections']
    })
    return result.filePaths
  })

  // ============ KEYBOARD SHORTCUTS ============
  ipcMain.handle('shortcuts:get-all', async () => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.getAllShortcuts()
  })

  ipcMain.handle('shortcuts:get-by-category', async (_, category: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.getShortcutsByCategory(category)
  })

  ipcMain.handle('shortcuts:get', async (_, id: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.getShortcut(id)
  })

  ipcMain.handle('shortcuts:update', async (_, id: string, newBinding: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.updateShortcut(id, newBinding)
  })

  ipcMain.handle('shortcuts:validate-binding', async (_, binding: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.isValidBinding(binding)
  })

  ipcMain.handle('shortcuts:check-conflict', async (_, binding: string, excludeId?: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.hasConflict(binding, excludeId)
  })

  ipcMain.handle('shortcuts:find-conflicts', async () => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.findConflicts()
  })

  ipcMain.handle('shortcuts:reset', async (_, id: string) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.resetShortcut(id)
  })

  ipcMain.handle('shortcuts:reset-all', async () => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.resetAllShortcuts()
  })

  ipcMain.handle('shortcuts:set-enabled', async (_, id: string, enabled: boolean) => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.setShortcutEnabled(id, enabled)
  })

  ipcMain.handle('shortcuts:get-stats', async () => {
    const { shortcutManager } = await import('./shortcutManager')
    return shortcutManager.getStats()
  })

  console.log('IPC handlers set up')
}
