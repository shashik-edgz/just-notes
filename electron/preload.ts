import { contextBridge, ipcRenderer } from 'electron'

// Define the API interface
export interface ElectronAPI {
  // Notes operations
  notes: {
    getAll: () => Promise<any[]>
    getById: (id: string) => Promise<any>
    create: (note: any) => Promise<any>
    update: (id: string, updates: any) => Promise<any>
    delete: (id: string) => Promise<void>
    search: (query: string) => Promise<any[]>
    getToday: () => Promise<any>
    getTasks: () => Promise<any[]>
  }

  // App operations
  app: {
    getVersion: () => Promise<string>
    checkForUpdates: () => Promise<void>
  }

  // File operations
  file: {
    showSaveDialog: (options: any) => Promise<any>
  }

  // Event listeners
  on: (channel: string, callback: (...args: any[]) => void) => void
  removeAllListeners: (channel: string) => void
}

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
const electronAPI: ElectronAPI = {
  notes: {
    getAll: () => ipcRenderer.invoke('notes:getAll'),
    getById: (id: string) => ipcRenderer.invoke('notes:getById', id),
    create: (note: any) => ipcRenderer.invoke('notes:create', note),
    update: (id: string, updates: any) => ipcRenderer.invoke('notes:update', id, updates),
    delete: (id: string) => ipcRenderer.invoke('notes:delete', id),
    search: (query: string) => ipcRenderer.invoke('notes:search', query),
    getToday: () => ipcRenderer.invoke('notes:getToday'),
    getTasks: () => ipcRenderer.invoke('notes:getTasks')
  },

  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    checkForUpdates: () => ipcRenderer.invoke('app:checkForUpdates')
  },

  file: {
    showSaveDialog: (options: any) => ipcRenderer.invoke('file:showSaveDialog', options)
  },

  on: (channel: string, callback: (...args: any[]) => void) => {
    const validChannels = [
      'new-note',
      'todays-note',
      'show-search',
      'navigate-overview'
    ]
    
    if (validChannels.includes(channel)) {
      ipcRenderer.on(channel, callback)
    }
  },

  removeAllListeners: (channel: string) => {
    ipcRenderer.removeAllListeners(channel)
  }
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

// Types for the renderer
declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}