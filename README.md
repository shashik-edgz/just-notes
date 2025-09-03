# OfficeNote 📝

A simple yet powerful macOS notes app built with Electron, React, and TypeScript. Designed for office productivity with privacy and simplicity in mind.

![OfficeNote](https://img.shields.io/badge/Platform-macOS-blue) ![License](https://img.shields.io/badge/License-MIT-green) ![Electron](https://img.shields.io/badge/Electron-28.0.0-blue) ![React](https://img.shields.io/badge/React-18.2.0-blue)

## ✨ Features

- 📝 **Private & Offline-first** - All data stored locally, works without internet
- 📅 **Auto Daily Notes** - Automatically creates daily office notes (Mon-Fri)
- 🤖 **Smart Titles** - Automatic title generation from content
- 📋 **Overview Dashboard** - Summarizes all notes and lists active tasks
- 🏷️ **Auto-categorization** - Intelligent content categorization
- ⚡ **Fast & Clean** - Minimal UI inspired by Apple Notes, Bear, and Craft
- 🔒 **Secure** - Local SQLite storage, no cloud dependencies
- ⌨️ **Keyboard Shortcuts** - Full keyboard navigation support
- 📤 **Export** - Export your data anytime as JSON

## 🚀 Quick Start

```bash
# Clone and install
git clone <repository-url>
cd officenote
npm install

# Start development
npm run dev

# Build for production
npm run build

# Package for macOS (requires macOS)
npm run dist:mac
```

## 🛠 Development

### Prerequisites
- Node.js 18+ 
- npm or yarn
- macOS (for building .dmg)

### Development Commands
```bash
npm run dev          # Start dev environment
npm run build        # Build for production  
npm run dist:mac     # Package macOS DMG
npm run type-check   # TypeScript validation
npm run lint         # ESLint validation
```

### Development Scripts
```bash
./scripts/dev.sh           # Quick development start
./scripts/build-release.sh # Production build pipeline
```

## 📱 App Features

### Daily Notes
- Auto-generated Monday through Friday
- Smart templates with predefined sections
- Automatic categorization as "daily" notes

### Overview Dashboard
- Statistics: total notes, task completion rate, daily activity
- Recent notes with previews and metadata
- Active tasks list with completion tracking
- Quick actions for common operations

### Note Management
- Real-time auto-save (1-second delay)
- Smart title generation from content
- Automatic categorization (meetings, projects, ideas, goals, research)
- Tag support with visual indicators
- Full-text search across all notes

### Privacy & Security
- 100% offline operation
- Local SQLite database
- No telemetry or analytics
- Export functionality for data portability

## 🏗 Architecture

### Electron Process Architecture
```
Main Process (electron/main.ts)
├── Window Management
├── Menu System  
├── IPC Handlers
└── Services
    ├── DatabaseService (SQLite operations)
    └── NotesService (Business logic)

Preload Script (electron/preload.ts)
├── Secure IPC Bridge
└── Type-safe API exposure

Renderer Process (src/)
├── React App
├── Zustand State Management
├── Component Library
└── Utility Functions
```

### Data Flow
```
UI Components → Zustand Store → IPC → Main Process → Services → SQLite
```

## 📦 Building & Distribution

### macOS DMG Creation
1. Build the application: `npm run build`
2. Package for macOS: `npm run dist:mac`
3. DMG created in `release/` directory

### Code Signing & Notarization
Set up environment variables:
```bash
export APPLE_ID="your-apple-id@email.com"
export APPLE_ID_PASS="your-app-specific-password" 
export APPLE_TEAM_ID="your-team-id"
```

### Auto-Updates
- Built-in update checking via electron-updater
- GitHub releases integration
- Automatic download and installation

## 🔧 Configuration

### Environment Variables
Copy `.env.example` to `.env` and configure:
```bash
cp .env.example .env
```

### Database Location
- Development: `./officenote.db`
- Production: `~/Library/Application Support/OfficeNote/officenote.db`

## 🎨 UI Design Philosophy

- **Minimal & Clean** - No unnecessary UI elements
- **macOS Native** - Follows macOS design guidelines
- **Fast & Responsive** - Optimized for performance
- **Keyboard-first** - Full keyboard navigation
- **Accessible** - Proper contrast and focus management

## 🧪 Testing

```bash
npm test              # Run tests
npm run type-check    # TypeScript validation
npm run lint          # Code quality checks
```

## 📄 License

MIT License - see LICENSE file for details.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📞 Support

For issues and feature requests, please use the GitHub issue tracker.