# OfficeNote Development Guide

## Quick Start

```bash
# Install dependencies
npm install

# Start development environment
npm run dev
# OR
./scripts/dev.sh
```

## Project Structure

```
officenote/
├── electron/                 # Electron main process
│   ├── main.ts              # Main process entry point
│   ├── preload.ts           # Secure IPC bridge
│   └── services/            # Business logic services
│       ├── database.ts      # SQLite database operations
│       └── notes.ts         # Notes management logic
├── src/                     # React renderer process
│   ├── App.tsx              # Main React application
│   ├── components/          # Reusable UI components
│   ├── pages/               # Main application pages
│   ├── stores/              # Zustand state management
│   ├── shared/              # Shared types and interfaces
│   └── utils/               # Helper utilities
├── assets/                  # Build assets (icons, etc.)
└── scripts/                 # Build and development scripts
```

## Development Workflow

### 1. Starting Development
```bash
npm run dev
```
This starts:
- Vite dev server on http://localhost:5173
- Electron app in development mode
- Hot reload for both React and Electron

### 2. Building for Production
```bash
npm run build        # Build both renderer and main
npm run dist:mac     # Package for macOS
```

### 3. Development Scripts
```bash
./scripts/dev.sh           # Start development environment
./scripts/build-release.sh # Full production build
```

## Key Features Implementation

### 📅 Daily Notes
- Automatically created Monday-Friday
- Smart template with sections for focus, meetings, tasks
- Stored with `isDaily: true` flag and date

### 🤖 Smart Titles
- Generated from first meaningful content line
- Removes markdown formatting
- Falls back to timestamp-based titles

### 🏷️ Auto-categorization
- Rules-based categorization by content keywords
- Categories: meetings, projects, ideas, goals, research, general
- Future: AI embeddings for semantic categorization

### 📊 Overview Dashboard
- Real-time statistics and summaries
- Active tasks extraction from all notes
- Recent notes with previews and metadata

### 🔒 Privacy & Security
- All data stored locally in SQLite
- No cloud sync or external dependencies
- Encrypted at rest (via SQLite encryption)

## Database Schema

### Notes Table
```sql
CREATE TABLE notes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT NOT NULL,
  tags TEXT NOT NULL,           -- JSON array
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  is_daily INTEGER NOT NULL,
  date TEXT,                    -- YYYY-MM-DD for daily notes
  embedding TEXT                -- JSON vector for AI categorization
)
```

### Tasks Table
```sql
CREATE TABLE tasks (
  id TEXT PRIMARY KEY,
  note_id TEXT NOT NULL,
  content TEXT NOT NULL,
  completed INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (note_id) REFERENCES notes (id)
)
```

## macOS Integration

### Menu Bar
- Native macOS menu with keyboard shortcuts
- File operations (New Note, Today's Note, Export)
- View navigation (Overview, Search)

### Keyboard Shortcuts
- `⌘N` - New Note
- `⌘T` - Today's Note  
- `⌘F` - Search
- `⌘1` - Overview
- `⌘S` - Save Note

### Window Management
- Native macOS title bar with traffic lights
- Proper window state management
- macOS-style sidebar and layout

## Packaging & Distribution

### Code Signing (macOS)
Set environment variables:
```bash
export APPLE_ID="your-apple-id@email.com"
export APPLE_ID_PASS="app-specific-password"
export APPLE_TEAM_ID="your-team-id"
```

### Building DMG
```bash
npm run dist:mac
```

The DMG will be created in `release/` directory with:
- Proper app icon and branding
- Drag-to-Applications installer
- Code signing and notarization (if credentials provided)

## Troubleshooting

### Build Issues
- Ensure Node.js 18+ is installed
- Clear `node_modules` and reinstall if needed
- Check TypeScript compilation: `npm run type-check`

### Electron Issues
- Check main process logs in Console.app
- Use `npm run dev` to see detailed error messages
- Verify preload script is loading correctly

### Database Issues
- Database file location: `~/Library/Application Support/OfficeNote/`
- Check file permissions and SQLite installation
- Use Electron DevTools to debug IPC calls

## Performance Optimization

### React Optimization
- Components use React.memo where appropriate
- Zustand store minimizes re-renders
- Virtual scrolling for large note lists (future enhancement)

### Electron Optimization
- Lazy loading of services
- Efficient IPC with minimal data transfer
- SQLite with WAL mode for better performance

## Future Enhancements

- [ ] AI-powered semantic search
- [ ] Rich text editing with markdown preview
- [ ] Note linking and backlinks
- [ ] Export to various formats (PDF, Markdown)
- [ ] Themes and customization
- [ ] Plugin system for extensions