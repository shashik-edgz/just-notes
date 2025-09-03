import { create } from 'zustand'
import { Note, Task, NoteCreate, NoteUpdate, AppState, NoteSummary } from '@shared/types'

interface NotesStore {
  // State
  notes: Note[]
  tasks: Task[]
  appState: AppState
  loading: boolean
  error: string | null

  // Actions
  initializeStore: () => Promise<void>
  refreshNotes: () => Promise<void>
  refreshTasks: () => Promise<void>
  
  // Notes
  createNote: (noteData: NoteCreate) => Promise<Note>
  updateNote: (id: string, updates: NoteUpdate) => Promise<Note | null>
  deleteNote: (id: string) => Promise<boolean>
  searchNotes: (query: string) => Promise<Note[]>
  getTodaysNote: () => Promise<Note>

  // App state
  setCurrentNoteId: (id: string | null) => void
  setSearchQuery: (query: string) => void
  setSelectedCategory: (category: string) => void
  setSidebarCollapsed: (collapsed: boolean) => void
  setError: (error: string | null) => void

  // Computed
  getFilteredNotes: () => Note[]
  getNoteSummaries: () => NoteSummary[]
  getTasksByNoteId: (noteId: string) => Task[]
}

export const useNotesStore = create<NotesStore>((set, get) => ({
  // Initial state
  notes: [],
  tasks: [],
  appState: {
    currentNoteId: null,
    searchQuery: '',
    selectedCategory: 'all',
    sidebarCollapsed: false
  },
  loading: false,
  error: null,

  // Initialize store
  initializeStore: async () => {
    set({ loading: true, error: null })
    try {
      await Promise.all([
        get().refreshNotes(),
        get().refreshTasks()
      ])
    } catch (error) {
      set({ error: error instanceof Error ? error.message : 'Failed to initialize' })
    } finally {
      set({ loading: false })
    }
  },

  // Refresh data
  refreshNotes: async () => {
    try {
      const notes = await window.electronAPI.notes.getAll()
      set({ notes })
    } catch (error) {
      console.error('Failed to refresh notes:', error)
      set({ error: 'Failed to load notes' })
    }
  },

  refreshTasks: async () => {
    try {
      const tasks = await window.electronAPI.notes.getTasks()
      set({ tasks })
    } catch (error) {
      console.error('Failed to refresh tasks:', error)
      set({ error: 'Failed to load tasks' })
    }
  },

  // Note operations
  createNote: async (noteData: NoteCreate) => {
    try {
      const note = await window.electronAPI.notes.create(noteData)
      set(state => ({ notes: [note, ...state.notes] }))
      return note
    } catch (error) {
      set({ error: 'Failed to create note' })
      throw error
    }
  },

  updateNote: async (id: string, updates: NoteUpdate) => {
    try {
      const updatedNote = await window.electronAPI.notes.update(id, updates)
      if (updatedNote) {
        set(state => ({
          notes: state.notes.map(note => 
            note.id === id ? updatedNote : note
          )
        }))
      }
      return updatedNote
    } catch (error) {
      set({ error: 'Failed to update note' })
      throw error
    }
  },

  deleteNote: async (id: string) => {
    try {
      await window.electronAPI.notes.delete(id)
      set(state => ({
        notes: state.notes.filter(note => note.id !== id),
        tasks: state.tasks.filter(task => task.noteId !== id)
      }))
      return true
    } catch (error) {
      set({ error: 'Failed to delete note' })
      return false
    }
  },

  searchNotes: async (query: string) => {
    try {
      return await window.electronAPI.notes.search(query)
    } catch (error) {
      set({ error: 'Search failed' })
      return []
    }
  },

  getTodaysNote: async () => {
    try {
      const note = await window.electronAPI.notes.getToday()
      // Update notes list if this is a new note
      const existingIndex = get().notes.findIndex(n => n.id === note.id)
      if (existingIndex === -1) {
        set(state => ({ notes: [note, ...state.notes] }))
      }
      return note
    } catch (error) {
      set({ error: 'Failed to get today\'s note' })
      throw error
    }
  },

  // App state setters
  setCurrentNoteId: (id: string | null) => {
    set(state => ({
      appState: { ...state.appState, currentNoteId: id }
    }))
  },

  setSearchQuery: (query: string) => {
    set(state => ({
      appState: { ...state.appState, searchQuery: query }
    }))
  },

  setSelectedCategory: (category: string) => {
    set(state => ({
      appState: { ...state.appState, selectedCategory: category as any }
    }))
  },

  setSidebarCollapsed: (collapsed: boolean) => {
    set(state => ({
      appState: { ...state.appState, sidebarCollapsed: collapsed }
    }))
  },

  setError: (error: string | null) => {
    set({ error })
  },

  // Computed getters
  getFilteredNotes: () => {
    const { notes, appState } = get()
    let filtered = notes

    // Filter by category
    if (appState.selectedCategory !== 'all') {
      filtered = filtered.filter(note => note.category === appState.selectedCategory)
    }

    // Filter by search query
    if (appState.searchQuery) {
      const query = appState.searchQuery.toLowerCase()
      filtered = filtered.filter(note => 
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query) ||
        note.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  },

  getNoteSummaries: () => {
    const { notes, tasks } = get()
    
    return notes.map(note => {
      const noteTasks = tasks.filter(task => task.noteId === note.id)
      const completedTasks = noteTasks.filter(task => task.completed)
      
      // Generate preview from content
      const preview = note.content
        .replace(/#{1,6}\s*/g, '') // Remove markdown headers
        .replace(/\[([x\s])\]/g, '') // Remove task checkboxes
        .split('\n')
        .filter(line => line.trim())
        .slice(0, 2)
        .join(' ')
        .substring(0, 120)

      return {
        id: note.id,
        title: note.title,
        category: note.category,
        taskCount: noteTasks.length,
        completedTaskCount: completedTasks.length,
        lastUpdated: note.updatedAt,
        preview: preview || 'No content'
      }
    })
  },

  getTasksByNoteId: (noteId: string) => {
    const { tasks } = get()
    return tasks.filter(task => task.noteId === noteId)
  }
}))