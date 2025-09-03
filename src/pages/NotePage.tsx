import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useNotesStore } from '../stores/notesStore'
import { Note } from '@shared/types'
import { format } from 'date-fns'

export function NotePage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { notes, updateNote, deleteNote, createNote } = useNotesStore()

  const [note, setNote] = useState<Note | null>(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')
  const [saving, setSaving] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)

  // Find note from store
  useEffect(() => {
    if (id === 'new') {
      // Creating a new note
      setNote(null)
      setTitle('')
      setContent('')
      setTags('')
    } else if (id) {
      const foundNote = notes.find(n => n.id === id)
      if (foundNote) {
        setNote(foundNote)
        setTitle(foundNote.title)
        setContent(foundNote.content)
        setTags(foundNote.tags.join(', '))
      } else {
        // Note not found, redirect to overview
        navigate('/')
      }
    }
  }, [id, notes, navigate])

  // Auto-save functionality
  const saveNote = useCallback(async () => {
    if (!title.trim() && !content.trim()) return

    setSaving(true)
    try {
      if (id === 'new' || !note) {
        // Create new note
        const newNote = await createNote({
          title: title || 'Untitled Note',
          content,
          tags: tags.split(',').map(tag => tag.trim()).filter(Boolean)
        })
        
        // Navigate to the new note's URL
        navigate(`/note/${newNote.id}`, { replace: true })
      } else {
        // Update existing note
        await updateNote(note.id, {
          title,
          content,
          tags: tags.split(',').map(tag => tag.trim()).filter(Boolean)
        })
      }
      
      setLastSaved(new Date())
    } catch (error) {
      console.error('Failed to save note:', error)
    } finally {
      setSaving(false)
    }
  }, [id, note, title, content, tags, createNote, updateNote, navigate])

  // Auto-save on content change
  useEffect(() => {
    const timer = setTimeout(() => {
      if ((title.trim() || content.trim()) && (id !== 'new' || title.trim() || content.trim())) {
        saveNote()
      }
    }, 1000)

    return () => clearTimeout(timer)
  }, [title, content, tags, saveNote])

  const handleDelete = async () => {
    if (!note) return
    
    if (confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(note.id)
        navigate('/')
      } catch (error) {
        console.error('Failed to delete note:', error)
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey) {
      if (e.key === 's') {
        e.preventDefault()
        saveNote()
      }
    }
  }

  // Handle textarea auto-resize
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value)
    
    // Auto-resize textarea
    e.target.style.height = 'auto'
    e.target.style.height = `${e.target.scrollHeight}px`
  }

  const getCategoryColor = (category: string): string => {
    const colors: Record<string, string> = {
      daily: 'bg-blue-100 text-blue-800',
      meetings: 'bg-green-100 text-green-800',
      projects: 'bg-purple-100 text-purple-800',
      ideas: 'bg-yellow-100 text-yellow-800',
      goals: 'bg-red-100 text-red-800',
      research: 'bg-indigo-100 text-indigo-800',
      general: 'bg-gray-100 text-gray-800'
    }
    return colors[category] || colors.general
  }

  const getCategoryIcon = (category: string): string => {
    const icons: Record<string, string> = {
      daily: '📅',
      meetings: '👥',
      projects: '📋',
      ideas: '💡',
      goals: '🎯',
      research: '🔍',
      general: '📄'
    }
    return icons[category] || '📄'
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="Back to Overview"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          {note && (
            <div className="flex items-center gap-2">
              <span className="text-lg">{getCategoryIcon(note.category)}</span>
              {note.category && (
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(note.category)}`}>
                  {note.category}
                </span>
              )}
              {note.isDaily && (
                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                  Daily Note
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          {/* Save status */}
          <div className="text-sm text-gray-500">
            {saving ? (
              <span className="flex items-center gap-2">
                <div className="w-3 h-3 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
                Saving...
              </span>
            ) : lastSaved ? (
              <span>Saved {format(lastSaved, 'h:mm a')}</span>
            ) : (
              <span>Auto-save enabled</span>
            )}
          </div>

          {/* Actions */}
          {note && (
            <button
              onClick={handleDelete}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete Note"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Note Editor */}
      <div className="flex-1 flex flex-col p-6 overflow-hidden">
        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Note title..."
          className="text-2xl font-bold border-none outline-none bg-transparent placeholder-gray-400 mb-4 resize-none"
        />

        {/* Tags */}
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Tags (comma-separated)..."
          className="text-sm text-gray-600 border-none outline-none bg-transparent placeholder-gray-400 mb-6"
        />

        {/* Content */}
        <textarea
          value={content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder="Start writing your note..."
          className="flex-1 border-none outline-none bg-transparent placeholder-gray-400 resize-none text-gray-900 leading-relaxed"
          style={{ minHeight: '400px' }}
        />

        {/* Footer info */}
        {note && (
          <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-xs text-gray-500">
            <span>
              Created {format(new Date(note.createdAt), 'MMM d, yyyy h:mm a')}
            </span>
            <span>
              {content.length} characters • {content.split(/\s+/).filter(Boolean).length} words
            </span>
          </div>
        )}
      </div>
    </div>
  )
}