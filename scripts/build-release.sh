#!/bin/bash

# Production build and packaging script
echo "🏗️ Building OfficeNote for release..."

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/ release/

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run type checking
echo "🔍 Type checking..."
npm run type-check

# Build the application
echo "🔨 Building application..."
npm run build

# Package for macOS
echo "📦 Packaging for macOS..."
npm run dist:mac

echo "✅ Build complete! Check the release/ directory for the DMG file."