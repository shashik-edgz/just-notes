import React from 'react'
import { Note } from '@shared/types'
import { format, isToday, isYesterday, isThisWeek } from 'date-fns'

interface NoteCardProps {
  note: Note
  taskCount?: number
  completedTaskCount?: number
  preview?: string
  onClick: () => void
}

export function NoteCard({ note, taskCount = 0, completedTaskCount = 0, preview, onClick }: NoteCardProps) {
  const formatRelativeDate = (dateString: string): string => {
    const date = new Date(dateString)
    
    if (isToday(date)) return 'Today'
    if (isYesterday(date)) return 'Yesterday'
    if (isThisWeek(date)) return format(date, 'EEEE')
    return format(date, 'MMM d')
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

  return (
    <div onClick={onClick} className="note-card group">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <span className="text-lg flex-shrink-0">{getCategoryIcon(note.category)}</span>
          <h3 className="font-semibold text-gray-900 text-truncate">{note.title}</h3>
          {note.isDaily && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800 flex-shrink-0">
              Daily
            </span>
          )}
        </div>
        <span className="text-xs text-gray-500 whitespace-nowrap ml-2">
          {formatRelativeDate(note.updatedAt)}
        </span>
      </div>

      {preview && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {preview}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(note.category)}`}>
            {note.category}
          </span>
          {taskCount > 0 && (
            <span className="flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {completedTaskCount}/{taskCount}
            </span>
          )}
        </div>
        
        {note.tags.length > 0 && (
          <div className="flex gap-1">
            {note.tags.slice(0, 2).map(tag => (
              <span
                key={tag}
                className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700"
              >
                {tag}
              </span>
            ))}
            {note.tags.length > 2 && (
              <span className="text-xs text-gray-400">+{note.tags.length - 2}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}