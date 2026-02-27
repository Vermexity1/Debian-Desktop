# Debian Desktop VM - PRD

## Original Problem Statement
Build a browser-based Debian VM with GNOME dark theme, window management, taskbar, virtual desktops, filesystem (IndexedDB), terminal emulator, 11 default apps, and a fully functional app installation system with 10 installable software packages.

## User Choices
- GNOME Dark Mode theme
- Extended apps: Terminal, File Manager, Web Browser, Text Editor, Calculator, Notes, Settings, Software Center, Image Viewer, System Monitor, Clock
- Extended terminal commands with grep, find, chmod, apt-get, pipes
- Full IndexedDB persistence
- Simple login with username/password

## Architecture
- **Backend**: FastAPI + MongoDB (auth only: register/login/verify JWT)
- **Frontend**: React + Zustand store + IndexedDB filesystem
- **Desktop Engine**: Window management, drag/resize, z-index, minimize/maximize/close, workspace switching
- **Filesystem**: IndexedDB-backed virtual Linux filesystem with full CRUD
- **Terminal**: JS-based command parser with pipe support, 20+ commands
- **Installation System**: Software Center → progress animation → filesystem entries → dock/desktop icons → fully functional app windows

## What's Been Implemented (Jan 2026)
### Core Desktop
- Login screen with register/login flow
- GNOME dark theme desktop with wallpaper
- Top panel (Activities, clock, system tray, workspace dots)
- Bottom dock with app icons and running indicators
- Window management (drag, resize, close, minimize, maximize, z-index)
- 4 virtual workspaces
- Right-click context menu
- Notification system

### 11 Default Apps
Terminal, File Manager, Web Browser, Text Editor, Calculator, Notes, Settings, Software Center, Image Viewer, System Monitor, Clock

### App Installation System (NEW)
- Software Center with search, progress bars, install/uninstall
- 10 fully functional installable apps: Firefox, LibreOffice Writer, GIMP, VLC, Blender, Inkscape, Audacity, VS Code, Thunderbird, Transmission
- Desktop icons auto-created on install
- Dock auto-updated with installed apps (separator between default/installed)
- Filesystem entries created (/usr/share/applications/, /home/user/Desktop/)
- Session persistence via localStorage

### Each Installed App Is Fully Functional
- **Firefox**: Tabs, URL bar, bookmarks, navigation, iframe
- **LibreOffice**: Rich text editor with formatting toolbar, save/open
- **GIMP**: Canvas drawing with brush/eraser/shapes/color picker
- **VLC**: Playlist, transport controls, seek bar, volume
- **Blender**: 3D viewport with orbiting cube, tools, properties panel
- **Inkscape**: SVG vector editor with shapes, drag, color controls
- **Audacity**: Waveform display, transport controls, zoom, tracks
- **VS Code**: File tree, tabs, code editor, terminal, status bar
- **Thunderbird**: Email folders, inbox, compose, message view
- **Transmission**: Torrent list with progress bars, add/pause/remove

## Prioritized Backlog
- P0: None (all core features complete)
- P1: Activities overview with window thumbnails, keyboard shortcuts (Alt+Tab, Super)
- P1: Drag files between File Manager and desktop
- P2: Multi-monitor support, snap windows to edges
- P2: Theme customization (accent colors, font size)
- P2: App state persistence across sessions (terminal history, open editor files)
