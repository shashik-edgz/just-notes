import { app, BrowserWindow, Menu, ipcMain, dialog, shell } from 'electron'
import { join } from 'path'
// Removed @electron-toolkit/utils dependency - implementing inline
import log from 'electron-log'
import { autoUpdater } from 'electron-updater'
import Store from 'electron-store'
import { DatabaseService } from './services/database'
import { NotesService } from './services/notes'

// Configure logging
log.transports.file.level = 'info'
autoUpdater.logger = log

// Initialize services
const store = new Store()
const databaseService = new DatabaseService()
const notesService = new NotesService(databaseService)

class AppManager {
  private mainWindow: BrowserWindow | null = null
  private isDev = process.env.NODE_ENV === 'development'

  constructor() {
    this.setupApp()
  }

  private setupApp() {
    // Set app user model id for windows
    if (process.platform === 'win32') {
      app.setAppUserModelId('com.officenote.app')
    }

    app.whenReady().then(() => {
      this.createWindow()
      this.setupMenu()
      this.setupIPC()
      this.setupAutoUpdater()
      this.initializeServices()

      app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) this.createWindow()
      })
    })

    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') app.quit()
    })
  }

  private createWindow(): void {
    // Create the browser window
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      titleBarStyle: 'hiddenInset',
      trafficLightPosition: { x: 20, y: 20 },
      webPreferences: {
        preload: join(__dirname, '../preload/preload.js'),
        sandbox: false,
        contextIsolation: true,
        nodeIntegration: false,
        webSecurity: true
      },
      show: false,
      backgroundColor: '#ffffff'
    })

    this.mainWindow.on('ready-to-show', () => {
      this.mainWindow?.show()
      
      if (this.isDev) {
        this.mainWindow?.webContents.openDevTools()
      }
    })

    this.mainWindow.webContents.setWindowOpenHandler((details) => {
      shell.openExternal(details.url)
      return { action: 'deny' }
    })

    // Load the app
    if (this.isDev && process.env['ELECTRON_RENDERER_URL']) {
      this.mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
    }
  }

  private setupMenu(): void {
    const template = [
      {
        label: 'OfficeNote',
        submenu: [
          { role: 'about' },
          { type: 'separator' },
          { role: 'services' },
          { type: 'separator' },
          { role: 'hide' },
          { role: 'hideOthers' },
          { role: 'unhide' },
          { type: 'separator' },
          { role: 'quit' }
        ]
      },
      {
        label: 'File',
        submenu: [
          {
            label: 'New Note',
            accelerator: 'CmdOrCtrl+N',
            click: () => this.mainWindow?.webContents.send('new-note')
          },
          {
            label: 'Today\'s Note',
            accelerator: 'CmdOrCtrl+T',
            click: () => this.mainWindow?.webContents.send('todays-note')
          },
          { type: 'separator' },
          {
            label: 'Export Notes',
            click: () => this.exportNotes()
          }
        ]
      },
      {
        label: 'Edit',
        submenu: [
          { role: 'undo' },
          { role: 'redo' },
          { type: 'separator' },
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
          { type: 'separator' },
          {
            label: 'Find',
            accelerator: 'CmdOrCtrl+F',
            click: () => this.mainWindow?.webContents.send('show-search')
          }
        ]
      },
      {
        label: 'View',
        submenu: [
          {
            label: 'Overview',
            accelerator: 'CmdOrCtrl+1',
            click: () => this.mainWindow?.webContents.send('navigate-overview')
          },
          { type: 'separator' },
          { role: 'reload' },
          { role: 'forceReload' },
          { role: 'toggleDevTools' },
          { type: 'separator' },
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { type: 'separator' },
          { role: 'togglefullscreen' }
        ]
      },
      {
        label: 'Window',
        submenu: [
          { role: 'minimize' },
          { role: 'close' }
        ]
      }
    ]

    const menu = Menu.buildFromTemplate(template as any)
    Menu.setApplicationMenu(menu)
  }

  private setupIPC(): void {
    // Notes operations
    ipcMain.handle('notes:getAll', () => notesService.getAllNotes())
    ipcMain.handle('notes:getById', (_, id: string) => notesService.getNoteById(id))
    ipcMain.handle('notes:create', (_, note) => notesService.createNote(note))
    ipcMain.handle('notes:update', (_, id: string, updates) => notesService.updateNote(id, updates))
    ipcMain.handle('notes:delete', (_, id: string) => notesService.deleteNote(id))
    ipcMain.handle('notes:search', (_, query: string) => notesService.searchNotes(query))
    ipcMain.handle('notes:getToday', () => notesService.getTodaysNote())
    ipcMain.handle('notes:getTasks', () => notesService.extractAllTasks())

    // App operations
    ipcMain.handle('app:getVersion', () => app.getVersion())
    ipcMain.handle('app:checkForUpdates', () => autoUpdater.checkForUpdatesAndNotify())
    
    // File operations
    ipcMain.handle('file:showSaveDialog', async (_, options) => {
      const result = await dialog.showSaveDialog(this.mainWindow!, options)
      return result
    })
  }

  private setupAutoUpdater(): void {
    if (this.isDev) return

    autoUpdater.checkForUpdatesAndNotify()
    
    autoUpdater.on('update-available', () => {
      log.info('Update available')
    })

    autoUpdater.on('update-downloaded', () => {
      log.info('Update downloaded')
      autoUpdater.quitAndInstall()
    })
  }

  private async initializeServices(): Promise<void> {
    try {
      await databaseService.initialize()
      await notesService.initialize()
      log.info('Services initialized successfully')
    } catch (error) {
      log.error('Failed to initialize services:', error)
    }
  }

  private async exportNotes(): Promise<void> {
    try {
      const { filePath } = await dialog.showSaveDialog(this.mainWindow!, {
        title: 'Export Notes',
        defaultPath: 'officenote-export.json',
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      })

      if (filePath) {
        await notesService.exportNotes(filePath)
      }
    } catch (error) {
      log.error('Export failed:', error)
    }
  }
}

// Initialize the app
new AppManager()