import { app, shell, BrowserWindow, Tray, Menu, globalShortcut, nativeImage, dialog } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { dbManager } from './database'
import { clipboardMonitor } from './clipboardMonitor'
import { setupIpcHandlers } from './ipcHandlers'

// Extend app interface to include isQuitting flag
interface ExtendedApp extends Electron.App {
  isQuitting: boolean
}

const extendedApp = app as ExtendedApp
extendedApp.isQuitting = false

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow(): void {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    frame: false, // Frameless window for custom title bar
    transparent: false,
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // HMR for renderer base on electron-vite cli.
  // Load the remote URL for development or the local html file for production.
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  // Set up IPC handlers
  setupIpcHandlers(mainWindow)

  // Handle window close - minimize to tray instead
  mainWindow.on('close', (event) => {
    if (!extendedApp.isQuitting) {
      event.preventDefault()
      mainWindow?.hide()
    }
  })
}

function createTray(): void {
  // Create tray icon (using default icon for now)
  tray = new Tray(nativeImage.createEmpty())

  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show GoBoard',
      click: () => {
        mainWindow?.show()
      }
    },
    { type: 'separator' },
    {
      label: 'Recent Clips',
      submenu: [
        { label: 'No recent clips', enabled: false }
      ]
    },
    { type: 'separator' },
    {
      label: 'Monitoring: On',
      click: () => {
        if (clipboardMonitor.isRunning()) {
          clipboardMonitor.stop()
        } else {
          clipboardMonitor.start((entry) => {
            mainWindow?.webContents.send('clipboard:new-entry', entry)
          })
        }
      }
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        extendedApp.isQuitting = true
        app.quit()
      }
    }
  ])

  tray.setContextMenu(contextMenu)
  tray.setToolTip('GoBoard - Clipboard Manager')

  tray.on('click', () => {
    mainWindow?.show()
  })
}

function registerGlobalShortcuts(): void {
  // Register global shortcut to toggle window
  globalShortcut.register('CommandOrControl+Alt+V', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
    }
  })

  console.log('Global shortcuts registered')
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(async () => {
  // Set app user model id for windows
  electronApp.setAppUserModelId('com.goboard')

  // Initialize database with error handling
  const dbInitialized = await dbManager.initialize()
  
  if (!dbInitialized) {
    const result = await dialog.showMessageBox({
      type: 'error',
      title: 'Database Error',
      message: 'Failed to initialize database',
      detail: 'The database might be corrupted. Would you like to recreate it?\n\nA backup of your current database will be created before recreating. You can restore it later if needed.',
      buttons: ['Recreate Database & Backup', 'Quit'],
      defaultId: 0,
      cancelId: 1
    })
    
    if (result.response === 0) {
      // User chose to recreate
      const recreated = await dbManager.recreateDatabase()
      if (!recreated) {
        dialog.showErrorBox('Fatal Error', 'Failed to recreate database. Please check permissions and try again.')
        app.quit()
        return
      }
    } else {
      // User chose to quit
      app.quit()
      return
    }
  }

  // Default open or close DevTools by F12 in development
  // and ignore CommandOrControl + R in production.
  // see https://github.com/alex8088/electron-toolkit/tree/master/packages/utils
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()
  createTray()
  registerGlobalShortcuts()

  // Start clipboard monitoring
  clipboardMonitor.start((entry) => {
    mainWindow?.webContents.send('clipboard:new-entry', entry)
  })

  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    extendedApp.isQuitting = true
    app.quit()
  }
})

app.on('before-quit', () => {
  extendedApp.isQuitting = true
  
  // Cleanup
  clipboardMonitor.stop()
  dbManager.close()
  globalShortcut.unregisterAll()
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.
