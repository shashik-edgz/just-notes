import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import log from 'electron-log'

export interface Note {
  id: string
  title: string
  content: string
  category: string
  tags: string[]
  createdAt: string
  updatedAt: string
  isDaily: boolean
  date?: string // For daily notes (YYYY-MM-DD)
  embedding?: string // JSON string of embedding vector
}

export interface Task {
  id: string
  noteId: string
  content: string
  completed: boolean
  createdAt: string
  updatedAt: string
}

export class DatabaseService {
  private db: Database.Database | null = null
  private dbPath: string

  constructor() {
    const userDataPath = app.getPath('userData')
    this.dbPath = join(userDataPath, 'officenote.db')
  }

  async initialize(): Promise<void> {
    try {
      this.db = new Database(this.dbPath)
      this.db.pragma('journal_mode = WAL')
      this.db.pragma('foreign_keys = ON')
      
      await this.createTables()
      log.info('Database initialized successfully')
    } catch (error) {
      log.error('Database initialization failed:', error)
      throw error
    }
  }

  private createTables(): void {
    if (!this.db) throw new Error('Database not initialized')

    // Notes table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'general',
        tags TEXT NOT NULL DEFAULT '[]',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        is_daily INTEGER NOT NULL DEFAULT 0,
        date TEXT,
        embedding TEXT,
        UNIQUE(date) WHERE is_daily = 1
      )
    `)

    // Tasks table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tasks (
        id TEXT PRIMARY KEY,
        note_id TEXT NOT NULL,
        content TEXT NOT NULL,
        completed INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (note_id) REFERENCES notes (id) ON DELETE CASCADE
      )
    `)

    // Create indexes for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_notes_created_at ON notes(created_at);
      CREATE INDEX IF NOT EXISTS idx_notes_category ON notes(category);
      CREATE INDEX IF NOT EXISTS idx_notes_is_daily ON notes(is_daily);
      CREATE INDEX IF NOT EXISTS idx_notes_date ON notes(date);
      CREATE INDEX IF NOT EXISTS idx_tasks_note_id ON tasks(note_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
    `)
  }

  // Notes operations
  getAllNotes(): Note[] {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, title, content, category, tags, created_at, updated_at, is_daily, date, embedding
      FROM notes 
      ORDER BY updated_at DESC
    `)
    
    const rows = stmt.all() as any[]
    return rows.map(this.mapRowToNote)
  }

  getNoteById(id: string): Note | null {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, title, content, category, tags, created_at, updated_at, is_daily, date, embedding
      FROM notes 
      WHERE id = ?
    `)
    
    const row = stmt.get(id) as any
    return row ? this.mapRowToNote(row) : null
  }

  createNote(note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note {
    if (!this.db) throw new Error('Database not initialized')
    
    const id = this.generateId()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO notes (id, title, content, category, tags, created_at, updated_at, is_daily, date, embedding)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(
      id,
      note.title,
      note.content,
      note.category,
      JSON.stringify(note.tags),
      now,
      now,
      note.isDaily ? 1 : 0,
      note.date || null,
      note.embedding || null
    )
    
    return {
      ...note,
      id,
      createdAt: now,
      updatedAt: now
    }
  }

  updateNote(id: string, updates: Partial<Note>): Note | null {
    if (!this.db) throw new Error('Database not initialized')
    
    const existing = this.getNoteById(id)
    if (!existing) return null
    
    const now = new Date().toISOString()
    const updatedNote = { ...existing, ...updates, updatedAt: now }
    
    const stmt = this.db.prepare(`
      UPDATE notes 
      SET title = ?, content = ?, category = ?, tags = ?, updated_at = ?, embedding = ?
      WHERE id = ?
    `)
    
    stmt.run(
      updatedNote.title,
      updatedNote.content,
      updatedNote.category,
      JSON.stringify(updatedNote.tags),
      now,
      updatedNote.embedding || null,
      id
    )
    
    return updatedNote
  }

  deleteNote(id: string): boolean {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare('DELETE FROM notes WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }

  searchNotes(query: string): Note[] {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, title, content, category, tags, created_at, updated_at, is_daily, date, embedding
      FROM notes 
      WHERE title LIKE ? OR content LIKE ?
      ORDER BY updated_at DESC
    `)
    
    const searchTerm = `%${query}%`
    const rows = stmt.all(searchTerm, searchTerm) as any[]
    return rows.map(this.mapRowToNote)
  }

  getDailyNote(date: string): Note | null {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, title, content, category, tags, created_at, updated_at, is_daily, date, embedding
      FROM notes 
      WHERE is_daily = 1 AND date = ?
    `)
    
    const row = stmt.get(date) as any
    return row ? this.mapRowToNote(row) : null
  }

  // Tasks operations
  getAllTasks(): Task[] {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, note_id, content, completed, created_at, updated_at
      FROM tasks 
      ORDER BY created_at DESC
    `)
    
    const rows = stmt.all() as any[]
    return rows.map(this.mapRowToTask)
  }

  getTasksByNoteId(noteId: string): Task[] {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, note_id, content, completed, created_at, updated_at
      FROM tasks 
      WHERE note_id = ?
      ORDER BY created_at ASC
    `)
    
    const rows = stmt.all(noteId) as any[]
    return rows.map(this.mapRowToTask)
  }

  createTask(task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    if (!this.db) throw new Error('Database not initialized')
    
    const id = this.generateId()
    const now = new Date().toISOString()
    
    const stmt = this.db.prepare(`
      INSERT INTO tasks (id, note_id, content, completed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `)
    
    stmt.run(id, task.noteId, task.content, task.completed ? 1 : 0, now, now)
    
    return {
      ...task,
      id,
      createdAt: now,
      updatedAt: now
    }
  }

  updateTask(id: string, updates: Partial<Task>): Task | null {
    if (!this.db) throw new Error('Database not initialized')
    
    const existing = this.getTaskById(id)
    if (!existing) return null
    
    const now = new Date().toISOString()
    const updatedTask = { ...existing, ...updates, updatedAt: now }
    
    const stmt = this.db.prepare(`
      UPDATE tasks 
      SET content = ?, completed = ?, updated_at = ?
      WHERE id = ?
    `)
    
    stmt.run(updatedTask.content, updatedTask.completed ? 1 : 0, now, id)
    return updatedTask
  }

  deleteTask(id: string): boolean {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare('DELETE FROM tasks WHERE id = ?')
    const result = stmt.run(id)
    return result.changes > 0
  }

  private getTaskById(id: string): Task | null {
    if (!this.db) throw new Error('Database not initialized')
    
    const stmt = this.db.prepare(`
      SELECT id, note_id, content, completed, created_at, updated_at
      FROM tasks 
      WHERE id = ?
    `)
    
    const row = stmt.get(id) as any
    return row ? this.mapRowToTask(row) : null
  }

  // Utility methods
  private mapRowToNote(row: any): Note {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category,
      tags: JSON.parse(row.tags || '[]'),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      isDaily: Boolean(row.is_daily),
      date: row.date,
      embedding: row.embedding
    }
  }

  private mapRowToTask(row: any): Task {
    return {
      id: row.id,
      noteId: row.note_id,
      content: row.content,
      completed: Boolean(row.completed),
      createdAt: row.created_at,
      updatedAt: row.updated_at
    }
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  }

  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}