import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotesStore } from '../stores/notesStore'
import { format, isToday } from 'date-fns'
import { NoteSummary, Task } from '@shared/types'
import { NoteCard } from '../components/NoteCard'
import { TaskItem } from '../components/TaskItem'

export function OverviewPage() {
  const navigate = useNavigate()
  const { 
    notes, 
    tasks, 
    getNoteSummaries, 
    getFilteredNotes,
    appState,
    createNote,
    getTodaysNote
  } = useNotesStore()

  const [summaries, setSummaries] = useState<NoteSummary[]>([])
  const [activeTasks, setActiveTasks] = useState<Task[]>([])

  useEffect(() => {
    setSummaries(getNoteSummaries())
    setActiveTasks(tasks.filter(task => !task.completed))
  }, [notes, tasks, getNoteSummaries])

  const handleCreateNote = async () => {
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

  const handleNoteSelect = (noteId: string) => {
    navigate(`/note/${noteId}`)
  }

  const handleTaskToggle = async (taskId: string) => {
    // TODO: Implement task toggle functionality
    console.log('Toggle task:', taskId)
  }

  const filteredNotes = getFilteredNotes()
  const todaysNotes = notes.filter(note => {
    const noteDate = new Date(note.updatedAt)
    return isToday(noteDate)
  })

  const totalTasks = tasks.length
  const completedTasks = tasks.filter(task => task.completed).length
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

  return (
    <div className="h-full overflow-y-auto scrollbar-thin bg-white">
      <div className="max-w-6xl mx-auto p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Overview</h1>
          <p className="text-gray-600">
            {format(new Date(), 'EEEE, MMMM do, yyyy')} • {notes.length} notes • {activeTasks.length} active tasks
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Total Notes</p>
                <p className="text-2xl font-bold text-blue-900">{notes.length}</p>
              </div>
              <div className="text-2xl">📝</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Tasks Complete</p>
                <p className="text-2xl font-bold text-green-900">{completionRate}%</p>
              </div>
              <div className="text-2xl">✅</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-600 text-sm font-medium">Today's Activity</p>
                <p className="text-2xl font-bold text-purple-900">{todaysNotes.length}</p>
              </div>
              <div className="text-2xl">🔥</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-600 text-sm font-medium">Active Tasks</p>
                <p className="text-2xl font-bold text-orange-900">{activeTasks.length}</p>
              </div>
              <div className="text-2xl">⏰</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-4 mb-8">
          <button
            onClick={handleCreateNote}
            className="btn-primary"
          >
            ✏️ New Note
          </button>
          <button
            onClick={handleTodaysNote}
            className="btn-secondary"
          >
            📅 Today's Note
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Notes */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Recent Notes</h2>
              <span className="text-sm text-gray-500">
                {appState.selectedCategory !== 'all' && `Filtered by ${appState.selectedCategory}`}
              </span>
            </div>

            <div className="space-y-4">
              {filteredNotes.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">📝</div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No notes yet</h3>
                  <p className="text-gray-600 mb-4">Create your first note to get started</p>
                  <button onClick={handleCreateNote} className="btn-primary">
                    Create Note
                  </button>
                </div>
              ) : (
                filteredNotes.slice(0, 10).map(note => {
                  const summary = summaries.find(s => s.id === note.id)
                  
                  return (
                    <NoteCard
                      key={note.id}
                      note={note}
                      taskCount={summary?.taskCount}
                      completedTaskCount={summary?.completedTaskCount}
                      preview={summary?.preview}
                      onClick={() => handleNoteSelect(note.id)}
                    />
                  )
                })
              )}
            </div>
          </div>

          {/* Active Tasks */}
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Active Tasks</h2>
              <span className="text-sm text-gray-500">{activeTasks.length}</span>
            </div>

            <div className="space-y-3">
              {activeTasks.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-2xl mb-2">✅</div>
                  <p className="text-sm text-gray-600">No active tasks</p>
                </div>
              ) : (
                activeTasks.slice(0, 15).map(task => {
                  const note = notes.find(n => n.id === task.noteId)
                  
                  return (
                    <TaskItem
                      key={task.id}
                      task={task}
                      note={note}
                      onToggle={handleTaskToggle}
                    />
                  )
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}