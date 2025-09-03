import React from 'react'
import { Sidebar } from './Sidebar'
import { useNotesStore } from '../stores/notesStore'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  const { appState, setSidebarCollapsed } = useNotesStore()

  return (
    <div className="flex h-screen bg-gray-25">
      {/* Title Bar */}
      <div className="fixed top-0 left-0 right-0 h-12 bg-white/80 backdrop-blur-md border-b border-gray-200 drag-region z-50">
        <div className="flex items-center h-full px-20">
          <button
            onClick={() => setSidebarCollapsed(!appState.sidebarCollapsed)}
            className="no-drag p-1 rounded hover:bg-gray-100 transition-colors"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="ml-4 text-sm font-medium text-gray-700 no-drag">OfficeNote</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 pt-12">
        {/* Sidebar */}
        <div className={`transition-all duration-300 ${
          appState.sidebarCollapsed ? 'w-0' : 'w-80'
        } flex-shrink-0`}>
          {!appState.sidebarCollapsed && <Sidebar />}
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden">
          {children}
        </div>
      </div>
    </div>
  )
}