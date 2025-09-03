#!/bin/bash

# Development startup script for OfficeNote
echo "🚀 Starting OfficeNote development environment..."

# Check if dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Start development servers
echo "🔧 Starting Vite dev server and Electron..."
npm run dev