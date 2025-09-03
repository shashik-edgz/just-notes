export interface Note {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: string
  updatedAt: string
  isDaily: boolean
  date?: string
  embedding?: string
}

export interface Task {
  id: string
  noteId: string
  content: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export interface NoteCreate {
  title?: string
  content?: string
  category?: string
  tags?: string[]
  isDaily?: boolean
  date?: string
}

export interface NoteUpdate {
  title?: string
  content?: string
  category?: string
  tags?: string[]
}

export type Category = 'general' | 'meetings' | 'projects' | 'ideas' | 'goals' | 'research' | 'daily'

export interface AppState {
  currentNoteId: string | null
  searchQuery: string
  selectedCategory: Category | 'all'
  sidebarCollapsed: boolean
}

export interface NoteSummary {
  id: string
  title: string
  category: string
  taskCount: number
  completedTaskCount: number
  lastUpdated: string
  preview: string
}