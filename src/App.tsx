import React, { useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { Layout } from './components/Layout'
import { OverviewPage } from './pages/OverviewPage'
import { NotePage } from './pages/NotePage'
import { SettingsPage } from './pages/SettingsPage'
import { useNotesStore } from './stores/notesStore'

function App() {
  const { initializeStore } = useNotesStore()

  useEffect(() => {
    // Initialize the store when app starts
    initializeStore()

    // Set up event listeners for menu actions
    const handleNewNote = () => {
      // Navigate to new note
      window.location.hash = '#/note/new'
    }

    const handleTodaysNote = async () => {
      try {
        const todaysNote = await window.electronAPI.notes.getToday()
        window.location.hash = `#/note/${todaysNote.id}`
      } catch (error) {
        console.error('Failed to get today\'s note:', error)
      }
    }

    const handleNavigateOverview = () => {
      window.location.hash = '#/'
    }

    const handleShowSearch = () => {
      // Trigger search functionality
      const searchInput = document.querySelector('[data-search-input]') as HTMLInputElement
      if (searchInput) {
        searchInput.focus()
      }
    }

    // Register event listeners
    window.electronAPI.on('new-note', handleNewNote)
    window.electronAPI.on('todays-note', handleTodaysNote)
    window.electronAPI.on('navigate-overview', handleNavigateOverview)
    window.electronAPI.on('show-search', handleShowSearch)

    return () => {
      // Cleanup
      window.electronAPI.removeAllListeners('new-note')
      window.electronAPI.removeAllListeners('todays-note')
      window.electronAPI.removeAllListeners('navigate-overview')
      window.electronAPI.removeAllListeners('show-search')
    }
  }, [initializeStore])

  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<OverviewPage />} />
          <Route path="/note/:id" element={<NotePage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </Layout>
    </Router>
  )
}

export default App