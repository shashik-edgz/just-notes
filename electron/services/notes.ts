import { DatabaseService, Note, Task } from './database'
import { format, isWeekend, startOfDay } from 'date-fns'
import log from 'electron-log'
import { writeFileSync } from 'fs'

export class NotesService {
  private database: DatabaseService

  constructor(database: DatabaseService) {
    this.database = database
  }

  async initialize(): Promise<void> {
    // Create today's note if it's a weekday and doesn't exist
    await this.ensureTodaysNote()
    log.info('NotesService initialized')
  }

  // Core note operations
  getAllNotes(): Note[] {
    return this.database.getAllNotes()
  }

  getNoteById(id: string): Note | null {
    return this.database.getNoteById(id)
  }

  createNote(noteData: {
    title?: string
    content?: string
    category?: string
    tags?: string[]
    isDaily?: boolean
    date?: string
  }): Note {
    const note = {
      title: noteData.title || 'Untitled Note',
      content: noteData.content || '',
      category: noteData.category || this.categorizeContent(noteData.content || ''),
      tags: noteData.tags || [],
      isDaily: noteData.isDaily || false,
      date: noteData.date,
      embedding: undefined
    }

    // Generate smart title if not provided
    if (!noteData.title && noteData.content) {
      note.title = this.generateSmartTitle(noteData.content)
    }

    return this.database.createNote(note)
  }

  updateNote(id: string, updates: Partial<Note>): Note | null {
    // Auto-categorize if content changed
    if (updates.content !== undefined) {
      updates.category = this.categorizeContent(updates.content)
    }

    // Update smart title if content changed and no explicit title
    if (updates.content !== undefined && !updates.title) {
      const existing = this.getNoteById(id)
      if (existing && (existing.title === 'Untitled Note' || existing.title.startsWith('Note from'))) {
        updates.title = this.generateSmartTitle(updates.content)
      }
    }

    return this.database.updateNote(id, updates)
  }

  deleteNote(id: string): boolean {
    return this.database.deleteNote(id)
  }

  searchNotes(query: string): Note[] {
    return this.database.searchNotes(query)
  }

  // Daily notes functionality
  async getTodaysNote(): Promise<Note> {
    const today = format(new Date(), 'yyyy-MM-dd')
    let note = this.database.getDailyNote(today)

    if (!note) {
      note = await this.createDailyNote(today)
    }

    return note
  }

  private async createDailyNote(date: string): Promise<Note> {
    const dateObj = new Date(date)
    const formattedDate = format(dateObj, 'EEEE, MMMM do, yyyy')
    
    const title = `Office Notes - ${formattedDate}`
    const content = this.generateDailyNoteTemplate(dateObj)

    return this.database.createNote({
      title,
      content,
      category: 'daily',
      tags: ['daily', 'office'],
      isDaily: true,
      date
    })
  }

  private generateDailyNoteTemplate(date: Date): string {
    const dayName = format(date, 'EEEE')
    
    return `# ${format(date, 'EEEE, MMMM do, yyyy')}

## 🎯 Today's Focus
- 

## 📝 Meeting Notes


## ✅ Tasks
- [ ] 

## 💡 Ideas & Thoughts


## 📞 Calls & Communications


## 🔗 Links & References


---
*Created automatically for ${dayName}*`
  }

  private async ensureTodaysNote(): Promise<void> {
    const today = new Date()
    
    // Only create daily notes for weekdays
    if (isWeekend(today)) return

    const dateStr = format(today, 'yyyy-MM-dd')
    const existing = this.database.getDailyNote(dateStr)

    if (!existing) {
      await this.createDailyNote(dateStr)
      log.info(`Created daily note for ${dateStr}`)
    }
  }

  // Smart categorization
  private categorizeContent(content: string): string {
    const lowerContent = content.toLowerCase()

    // Rules-based categorization
    if (lowerContent.includes('meeting') || lowerContent.includes('call') || lowerContent.includes('discussion')) {
      return 'meetings'
    }
    
    if (lowerContent.includes('project') || lowerContent.includes('task') || lowerContent.includes('deadline')) {
      return 'projects'
    }
    
    if (lowerContent.includes('idea') || lowerContent.includes('brainstorm') || lowerContent.includes('concept')) {
      return 'ideas'
    }
    
    if (lowerContent.includes('goal') || lowerContent.includes('objective') || lowerContent.includes('target')) {
      return 'goals'
    }
    
    if (lowerContent.includes('research') || lowerContent.includes('analysis') || lowerContent.includes('study')) {
      return 'research'
    }

    return 'general'
  }

  // Smart title generation
  private generateSmartTitle(content: string): string {
    if (!content.trim()) return 'Untitled Note'

    // Extract first meaningful line
    const lines = content.split('\n').filter(line => line.trim())
    if (lines.length === 0) return 'Untitled Note'

    let title = lines[0].trim()

    // Remove markdown headers
    title = title.replace(/^#{1,6}\s*/, '')

    // Remove common prefixes
    title = title.replace(/^(note|notes|todo|task):\s*/i, '')

    // Truncate if too long
    if (title.length > 60) {
      title = title.substring(0, 57) + '...'
    }

    // Fallback to date-based title
    if (title.length < 3) {
      title = `Note from ${format(new Date(), 'MMM do, h:mm a')}`
    }

    return title
  }

  // Task extraction
  extractAllTasks(): Task[] {
    return this.database.getAllTasks()
  }

  extractTasksFromNote(noteId: string): Task[] {
    const note = this.getNoteById(noteId)
    if (!note) return []

    const existingTasks = this.database.getTasksByNoteId(noteId)
    const extractedTasks = this.parseTasksFromContent(note.content)

    // Sync tasks - add new ones, keep existing ones
    const newTasks: Task[] = []
    
    for (const taskContent of extractedTasks) {
      const existing = existingTasks.find(t => t.content === taskContent.content)
      if (!existing) {
        const task = this.database.createTask({
          noteId,
          content: taskContent.content,
          completed: taskContent.completed
        })
        newTasks.push(task)
      }
    }

    return [...existingTasks, ...newTasks]
  }

  private parseTasksFromContent(content: string): Array<{content: string, completed: boolean}> {
    const taskRegex = /^[\s]*[-*]\s*\[([x\s])\]\s*(.+)$/gm
    const tasks: Array<{content: string, completed: boolean}> = []
    
    let match
    while ((match = taskRegex.exec(content)) !== null) {
      const completed = match[1].toLowerCase() === 'x'
      const taskContent = match[2].trim()
      
      if (taskContent) {
        tasks.push({
          content: taskContent,
          completed
        })
      }
    }

    return tasks
  }

  // Export functionality
  async exportNotes(filePath: string): Promise<void> {
    const notes = this.getAllNotes()
    const tasks = this.extractAllTasks()
    
    const exportData = {
      exportedAt: new Date().toISOString(),
      version: '1.0.0',
      notes,
      tasks
    }

    writeFileSync(filePath, JSON.stringify(exportData, null, 2))
    log.info(`Notes exported to ${filePath}`)
  }
}