import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useNotesStore } from '../stores/notesStore'
import { format } from 'date-fns'

const categories = [
  { id: 'all', name: 'All Notes', icon: '📝' },
  { id: 'daily', name: 'Daily Notes', icon: '📅' },
  { id: 'meetings', name: 'Meetings', icon: '👥' },
  { id: 'projects', name: 'Projects', icon: '📋' },
  { id: 'ideas', name: 'Ideas', icon: '💡' },
  { id: 'goals', name: 'Goals', icon: '🎯' },
  { id: 'research', name: 'Research', icon: '🔍' },
  { id: 'general', name: 'General', icon: '📄' }
]

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const {
    appState,
    notes,
    setSearchQuery,
    setSelectedCategory,
    createNote,
    getTodaysNote,
    getFilteredNotes
  } = useNotesStore()

  const [searchInput, setSearchInput] = useState('')

  const filteredNotes = getFilteredNotes()

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      setSearchQuery(searchInput)
    }, 300)

    return () => clearTimeout(delayedSearch)
  }, [searchInput, setSearchQuery])

  const handleNewNote = async () => {
    try {
      const note = await createNote({
        title: 'Untitled Note',
        content: '',
        category: 'general'
      })
      navigate(`/note/${note.id}`)
    } catch (error) {
      console.error('Failed to create note:', error)
    }
  }

  const handleTodaysNote = async () => {
    try {
      const note = await getTodaysNote()
      navigate(`/note/${note.id}`)
    } catch (error) {
      console.error('Failed to get today\'s note:', error)
    }
  }

  const handleCategorySelect = (categoryId: string) => {
    setSelectedCategory(categoryId)
    if (location.pathname !== '/') {
      navigate('/')
    }
  }

  const handleNoteSelect = (noteId: string) => {
    navigate(`/note/${noteId}`)
  }

  return (
    <div className="h-full bg-gray-50 border-r border-gray-200 flex flex-col">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search notes..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            data-search-input
            className="w-full pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="p-4 border-b border-gray-200 space-y-2">
        <button
          onClick={handleNewNote}
          className="w-full btn-primary text-sm py-2"
        >
          ✏️ New Note
        </button>
        <button
          onClick={handleTodaysNote}
          className="w-full btn-secondary text-sm py-2"
        >
          📅 Today's Note
        </button>
      </div>

      {/* Categories */}
      <div className="flex-1 overflow-y-auto scrollbar-thin">
        <div className="p-4">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Categories</h3>
          <div className="space-y-1">
            {categories.map(category => {
              const count = category.id === 'all' 
                ? notes.length 
                : notes.filter(note => note.category === category.id).length

              return (
                <button
                  key={category.id}
                  onClick={() => handleCategorySelect(category.id)}
                  className={`sidebar-item w-full text-left ${
                    appState.selectedCategory === category.id ? 'active' : ''
                  }`}
                >
                  <span className="text-sm mr-2">{category.icon}</span>
                  <span className="flex-1 text-sm">{category.name}</span>
                  <span className="text-xs text-gray-500">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Recent Notes */}
        <div className="p-4 border-t border-gray-200">
          <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Recent Notes ({filteredNotes.length})
          </h3>
          <div className="space-y-1">
            {filteredNotes.slice(0, 10).map(note => (
              <button
                key={note.id}
                onClick={() => handleNoteSelect(note.id)}
                className={`w-full text-left p-3 rounded-lg hover:bg-white transition-colors ${
                  location.pathname === `/note/${note.id}` ? 'bg-white shadow-sm' : ''
                }`}
              >
                <div className="text-sm font-medium text-gray-900 text-truncate mb-1">
                  {note.title}
                </div>
                <div className="text-xs text-gray-500 mb-1">
                  {format(new Date(note.updatedAt), 'MMM d, h:mm a')}
                </div>
                <div className="text-xs text-gray-400 text-truncate">
                  {note.content.replace(/#{1,6}\s*/g, '').substring(0, 50)}...
                </div>
                {note.isDaily && (
                  <div className="mt-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-primary-100 text-primary-800">
                      Daily
                    </span>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => navigate('/settings')}
          className="sidebar-item w-full text-left"
        >
          <span className="text-sm mr-2">⚙️</span>
          <span className="text-sm">Settings</span>
        </button>
      </div>
    </div>
  )
}