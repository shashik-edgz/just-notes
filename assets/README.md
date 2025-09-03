# Assets Directory

This directory contains build assets for the OfficeNote application.

## Required Assets

### App Icon (`icon.icns`)
- **Size**: 1024x1024 pixels minimum
- **Format**: PNG source, converted to ICNS for macOS
- **Style**: Clean, minimal, professional office theme

To create the icon:
1. Design a 1024x1024 PNG icon
2. Create icon set: `mkdir icon.iconset`
3. Generate multiple sizes:
   ```bash
   sips -z 16 16     icon.png --out icon.iconset/icon_16x16.png
   sips -z 32 32     icon.png --out icon.iconset/icon_16x16@2x.png
   sips -z 32 32     icon.png --out icon.iconset/icon_32x32.png
   sips -z 64 64     icon.png --out icon.iconset/icon_32x32@2x.png
   sips -z 128 128   icon.png --out icon.iconset/icon_128x128.png
   sips -z 256 256   icon.png --out icon.iconset/icon_128x128@2x.png
   sips -z 256 256   icon.png --out icon.iconset/icon_256x256.png
   sips -z 512 512   icon.png --out icon.iconset/icon_256x256@2x.png
   sips -z 512 512   icon.png --out icon.iconset/icon_512x512.png
   sips -z 1024 1024 icon.png --out icon.iconset/icon_512x512@2x.png
   ```
4. Convert to ICNS: `iconutil -c icns icon.iconset`

### DMG Background (`dmg-background.png`)
- **Size**: 540x380 pixels
- **Style**: Clean background for DMG installer
- **Content**: Subtle branding, installation instructions

### Entitlements (`entitlements.mac.plist`)
- Required for macOS code signing
- Enables necessary permissions for app functionality

## Icon Design Guidelines

- Use a notepad or document-inspired icon
- Incorporate office/productivity elements
- Maintain high contrast for visibility
- Follow macOS icon design guidelines
- Consider both light and dark menu bar contexts