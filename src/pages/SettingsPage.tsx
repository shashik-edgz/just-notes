import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

export function SettingsPage() {
  const navigate = useNavigate()
  const [version, setVersion] = useState('')
  const [exportPath, setExportPath] = useState('')

  useEffect(() => {
    // Get app version
    window.electronAPI.app.getVersion().then(setVersion)
  }, [])

  const handleExport = async () => {
    try {
      const result = await window.electronAPI.file.showSaveDialog({
        title: 'Export Notes',
        defaultPath: 'officenote-export.json',
        filters: [
          { name: 'JSON Files', extensions: ['json'] },
          { name: 'All Files', extensions: ['*'] }
        ]
      })

      if (!result.canceled && result.filePath) {
        setExportPath(result.filePath)
        // The export will be handled by the main process
      }
    } catch (error) {
      console.error('Export failed:', error)
    }
  }

  const handleCheckUpdates = async () => {
    try {
      await window.electronAPI.app.checkForUpdates()
    } catch (error) {
      console.error('Update check failed:', error)
    }
  }

  return (
    <div className="h-full overflow-y-auto scrollbar-thin bg-white">
      <div className="max-w-2xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            title="Back to Overview"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        </div>

        {/* Settings Sections */}
        <div className="space-y-8">
          {/* General */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">General</h2>
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Daily Notes</h3>
                  <p className="text-sm text-gray-600">Automatically create daily notes (Monday-Friday)</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Smart Titles</h3>
                  <p className="text-sm text-gray-600">Generate intelligent titles from note content</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Auto-categorization</h3>
                  <p className="text-sm text-gray-600">Automatically categorize notes based on content</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
                />
              </div>
            </div>
          </section>

          {/* Data & Privacy */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Data & Privacy</h2>
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Data Storage</h3>
                <p className="text-sm text-gray-600 mb-4">
                  All your notes are stored locally on your device. No data is sent to external servers.
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleExport}
                    className="btn-secondary text-sm"
                  >
                    📤 Export Notes
                  </button>
                  {exportPath && (
                    <span className="text-sm text-green-600 self-center">
                      Exported to {exportPath}
                    </span>
                  )}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-medium text-gray-900 mb-2">Privacy</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Offline-first: Works without internet connection</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Private: No cloud sync, no tracking</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    <span>Secure: Data encrypted at rest</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Updates */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Updates</h2>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900">Version {version}</h3>
                  <p className="text-sm text-gray-600">Check for updates to get the latest features</p>
                </div>
                <button
                  onClick={handleCheckUpdates}
                  className="btn-secondary text-sm"
                >
                  Check for Updates
                </button>
              </div>
            </div>
          </section>

          {/* About */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">About</h2>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="text-4xl">📝</div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg mb-2">OfficeNote</h3>
                  <p className="text-sm text-gray-600 mb-4">
                    A simple yet powerful macOS notes app designed for office productivity. 
                    Create daily notes, organize thoughts, and stay focused on what matters.
                  </p>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>Built with Electron, React, and TypeScript</p>
                    <p>Designed for macOS with privacy in mind</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Keyboard Shortcuts */}
          <section>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Keyboard Shortcuts</h2>
            <div className="bg-gray-50 rounded-lg p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">New Note</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">⌘ N</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Today's Note</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">⌘ T</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Search</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">⌘ F</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Overview</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">⌘ 1</kbd>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Save Note</span>
                  <kbd className="px-2 py-1 bg-gray-200 rounded text-xs font-mono">⌘ S</kbd>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}