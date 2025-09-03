import React from 'react'
import { Task, Note } from '@shared/types'

interface TaskItemProps {
  task: Task
  note?: Note
  onToggle: (taskId: string) => void
  onEdit?: (taskId: string, content: string) => void
}

export function TaskItem({ task, note, onToggle, onEdit }: TaskItemProps) {
  return (
    <div className="task-item group">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
      />
      
      <div className="flex-1 min-w-0">
        <p className={`text-sm ${task.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
          {task.content}
        </p>
        {note && (
          <p className="text-xs text-gray-500 text-truncate">
            from {note.title}
          </p>
        )}
      </div>

      {onEdit && (
        <button
          onClick={() => {
            const newContent = prompt('Edit task:', task.content)
            if (newContent && newContent !== task.content) {
              onEdit(task.id, newContent)
            }
          }}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-gray-600 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </button>
      )}
    </div>
  )
}