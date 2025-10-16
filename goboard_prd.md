# GoBoard - Clipboard Manager Desktop App
## Product Requirements Document

---

use references https://electron-vite.org/guide/features and https://tailwindcss.com/docs/installation/using-vite

## 1. Executive Summary

**GoBoard** is a fast, local-first clipboard manager built with Electrobun that automatically detects and stores clipboard content with rich metadata. It enables users to quickly access copy history, manage favorites, and intelligently organize clipboard entries without compromising privacy.

**Key Value Proposition:**
- Complete clipboard history on your device
- Zero data leaves your computer
- Auto-detection of content types with app context
- Lightning-fast retrieval with SQLite backend
- Privacy-first design

---

## 2. Product Overview

### 2.1 Purpose
GoBoard addresses clipboard management inefficiencies by providing a persistent, searchable clipboard history that captures not just content, but context about where and when content was copied.

### 2.2 Target Users
- Developers and technical professionals
- Designers and content creators
- Power users working with multiple applications
- Users who need to reference previous copies
- Privacy-conscious individuals

### 2.3 Platform & Technology
- **Framework:** Electrobun (lightweight Electron alternative)
- **Database:** SQLite (local, file-based)
- **Storage:** Local filesystem only
- **Architecture:** Desktop application with system tray integration
- **Language:** JavaScript/TypeScript

---

## 3. Core Features

### 3.1 Automatic Clipboard Monitoring
- **Auto-capture:** Continuously monitors system clipboard without user action
- **Capture frequency:** Monitor clipboard every 500ms-1s for new content
- **Deduplication:** Prevent identical consecutive copies from creating duplicate entries
- **Background operation:** Runs silently in system tray when minimized

### 3.2 Content Type Detection
Auto-detect and categorize clipboard content:

- **Text:** Plain text, code snippets, markdown
- **URLs:** Web links, local file paths
- **Images:** PNG, JPG, GIF, etc. (stored as base64 thumbnails)
- **Code:** Programming language syntax detection (JS, Python, SQL, HTML, etc.)
- **JSON:** Structured data with formatting detection
- **CSS:** Style sheets
- **HTML:** Markup content
- **Markdown:** Documentation format
- **Email addresses:** Pattern recognition
- **Phone numbers:** Pattern recognition
- **Credit card patterns:** (masked display, not stored)
- **API keys/Tokens:** Sensitive data warning
- **Binary/Unknown:** Fallback category

### 3.3 Source Application Detection
Capture and display:
- **Application name:** Name of active window when copy occurred
- **Application icon:** Fetch and display app icon/favicon
- **Window title:** Specific context of where copy originated
- **Timestamp:** Exact date and time of copy
- **Timezone:** User's timezone for accurate logging

### 3.4 Clipboard History
- **List view:** Chronological display of all clipboard entries
- **Search functionality:** Full-text search across content and metadata
- **Filter by type:** Filter results by content category
- **Sort options:** Recent first (default), oldest first, alphabetical
- **Pagination:** Load history in batches (50 entries per page by default)
- **Max history:** Configurable retention (default 10,000 entries)
- **Auto-cleanup:** Remove entries older than X days (configurable, default 30 days)

### 3.5 Favorites Management
- **Mark as favorite:** Star/flag important entries for quick access
- **Dedicated view:** Separate "Favorites" section
- **Quick access:** Top-level menu showing recent favorites
- **Batch operations:** Mark/unmark multiple entries as favorites
- **Persistent storage:** Favorites persist across sessions

### 3.6 Duplicate Detection & Management
- **Auto-detection:** Identify and flag duplicate entries
- **Smart deduplication:** Show only one instance with copy count
- **Duplicate history:** View all instances of duplicate content with timestamps
- **Merge duplicates:** Combine multiple instances into single entry with metadata
- **Display indicator:** Visual badge showing "Copied 3 times"

### 3.7 Quick Copy & Paste
- **Single-click restore:** Instantly restore any entry to clipboard
- **Keyboard shortcuts:** Quick access hotkeys
  - `Ctrl+Alt+V` (Windows/Linux) or `Cmd+Alt+V` (Mac): Toggle GoBoard window
  - `Ctrl+Enter` (Windows/Linux) or `Cmd+Enter` (Mac): Copy selected entry
- **Quick copy indicator:** Visual feedback when content copied to clipboard
- **Hotkey customization:** User-configurable keyboard shortcuts

### 3.8 Rich Entry Details
Each clipboard entry stores:
- **Content:** Full text/data
- **Type:** Detected content category
- **Source app:** Name and icon of originating application
- **Window title:** Context/document name
- **Timestamp:** Precise capture time
- **Timezone:** User timezone
- **Hash/Checksum:** For duplicate detection
- **Size:** Byte size of entry
- **Metadata:** Custom tags or notes added by user

### 3.9 Search & Filtering
- **Full-text search:** Real-time search across all content
- **Advanced filters:**
  - By date range
  - By content type
  - By source application
  - By favorites status
  - By size range
  - By keyword in app name/window title
- **Search suggestions:** Auto-complete from history
- **Regular expression:** Optional regex support for power users

### 3.10 Settings & Customization

#### 3.10.1 General Settings
- **Enable/disable monitoring:** Toggle clipboard capture on/off
- **Auto-launch:** Start application with system
- **System tray:** Always available in notification area
- **Appearance:** Light/dark theme toggle
- **Language:** Multi-language support selection
- **Notifications:** Enable/disable copy notifications

#### 3.10.2 Storage & Database
- **Database location:** Choose custom path for SQLite database
  - Default: `~/.goboard/clipboard.db`
  - Allow browse/select custom directory
  - Show current database size
  - Quick action to open database folder
- **Retention policy:** Set max history age (days, default 30)
- **Max entries:** Configure storage limit (default 10,000)
- **Auto-cleanup:** Enable/disable automatic cleanup of old entries
- **Backup options:** 
  - Manual backup/export to custom location
  - Backup frequency settings
  - Quick restore from backup

#### 3.10.3 Clipboard Monitoring
- **Capture interval:** Adjust monitoring frequency (100ms-5000ms, default 500ms)
- **Monitor when app inactive:** Background monitoring while minimized
- **Pause on inactivity:** Auto-pause after X minutes (disabled by default)

#### 3.10.3.1 Application Filtering
- **Filter mode:** Choose between Blacklist, Whitelist, or Smart mode
  - **Blacklist:** Capture all apps except selected (default)
  - **Whitelist:** Capture only from selected apps
  - **Smart:** Capture all but prioritize selected apps
- **Include applications:** Add apps to whitelist
  - Running apps discovery
  - Recently used apps
  - Browse installed applications
  - Custom app entry (executable or window title pattern)
- **Exclude applications:** Add apps to blacklist
  - Pre-populated suggestions (password managers, private apps)
  - Running apps discovery
  - Recently used apps
  - Browse installed applications
  - Custom app entry
- **App selection UI:** 
  - Search/filter apps by name
  - Show app icon, name, path
  - Show app usage stats (copy count, last used)
  - Multi-select checkboxes
  - Visual badges for included/excluded status
- **Dynamic app discovery:**
  - Auto-detect new running applications
  - Registry detection on Windows
  - Application bundles on macOS
  - Desktop files on Linux
- **Smart app suggestions:**
  - Suggest apps based on copy patterns
  - Learn preferred apps over time
  - Show warnings for privacy-sensitive apps
  
#### 3.10.3.2 Monitoring Exclusions (Existing)
- **Ignore duplicates:** Skip capturing identical consecutive content
- **Min content size:** Don't capture content smaller than X bytes
- **Ignore patterns:** Skip content matching regex patterns (e.g., single characters, numbers only)

#### 3.10.4 Sensitive Data
- **Warning indicators:** Flag and warn on API keys, tokens, passwords
- **Auto-mask sensitive data:** Option to mask API keys/tokens in display
- **Sensitive patterns:** Add custom regex patterns for sensitive content
- **Auto-delete sensitive:** Automatically remove sensitive entries after time period
- **No log sensitive:** Prevent sensitive content from being logged

#### 3.10.5 Keyboard Shortcuts
**Built-in shortcuts (customizable):**
- **Toggle window:** Show/hide main window (default: `Ctrl+Alt+V`)
- **Copy entry:** Copy selected entry to clipboard (default: `Ctrl+Enter`)
- **Add to favorites:** Mark/unmark as favorite (default: `Ctrl+Alt+F`)
- **Delete entry:** Remove selected entry (default: `Delete`)
- **Search focus:** Focus on search box (default: `Ctrl+F`)
- **Next entry:** Navigate to next (default: `Down Arrow`)
- **Previous entry:** Navigate to previous (default: `Up Arrow`)
- **Pause/Resume:** Toggle monitoring (default: `Ctrl+Alt+P`)
- **Open Settings:** Open settings window (default: `Ctrl+Alt+S`)
- **Clear history:** Clear all entries (default: `Ctrl+Shift+Delete`)

**Shortcut Manager Interface:**
- Visual list of all shortcuts with descriptions
- Edit button to change each shortcut
- Real-time conflict detection (warn if shortcut already in use)
- Reset to defaults button
- Import/export shortcut profiles
- Pre-configured profiles (default, vim-like, emacs-like)
- Test shortcut button to verify it works

**Shortcut Editor Dialog:**
- Clear description of what the action does
- Current shortcut display
- Record new shortcut (click to listen for key press)
- Visual key combination builder
- Conflict warning if shortcut taken
- Save/Cancel buttons
- Keyboard listener with visual feedback (show keys as pressed)

#### 3.10.6 Window Behavior
- **Window position on launch:**
  - Center of screen (default)
  - Last position (remember where it was closed)
  - Mouse cursor location
  - Top-left corner
  - Top-right corner
  - Bottom-left corner
  - Bottom-right corner
  - Custom X,Y coordinates
  
- **Window size management:**
  - Remember last size
  - Fixed size preset (small, medium, large)
  - Auto-fit content
  - Minimum window size (default 600x400)
  - Maximum window size (default screen width/height)
  - Allow resizing toggle
  
- **Window auto-resize:**
  - Auto-expand preview panel based on content
  - Expand/collapse sections automatically
  - Fit content height (auto-height based on results)
  - Remember column widths
  - Auto-wrap long content
  
- **Window behavior:**
  - Stay on top toggle (keep window above other apps)
  - Always minimize to tray (hide from taskbar)
  - Close button minimizes to tray instead of exiting
  - Show on all workspaces/virtual desktops
  - Restore window state on launch
  - Show animation when toggling (enabled/disabled)

#### 3.10.7 Appearance & Display
- **Theme:** Light, dark, system default
- **Font size:** Adjust UI font size (8pt-18pt, default 12pt)
- **Item height:** Adjust history entry height
- **Icon size:** Adjust app icon display size
- **Preview truncation:** How many characters to show in preview
- **Color scheme:** Custom color selection for UI elements
- **Compact mode:** Hide some UI elements for minimal view
- **Show timestamps:** Relative time (5 min ago) or absolute (2:45 PM)
- **Date format:** Customize date/time format

#### 3.10.8 Advanced Settings
- **Database encryption:** Enable SQLCipher encryption
- **Encryption password:** Set database password
- **Logging level:** Debug, info, warning, error
- **Log location:** Custom log file path
- **Performance mode:** Reduce UI animations for faster performance
- **Cache size:** In-memory cache size limit
- **Temp directory:** Custom temporary file location
- **Check for updates:** Auto-check or manual check
- **Developer tools:** Enable DevTools for debugging
- **Reset all settings:** Return to defaults (with confirmation)
- **Export settings:** Save current settings to JSON file
- **Import settings:** Load settings from JSON file

---

## 4. Technical Requirements

### 4.1 Database Schema

**Tables:**

The database schema includes:

**clipboard_entries** - Main table storing clipboard history entries with content, type, source application, timestamps, favorites status, and metadata

**app_registry** - Stores information about detected applications including name, path, icon, usage statistics, and whitelist/blacklist status

**whitelist_apps** - Tracks applications included in whitelist mode for capturing

**blacklist_apps** - Tracks applications excluded from capture

**favorites** - Junction table linking favorite entries to clipboard entries

**tags** - User-defined tags for organizing clipboard entries

**search_index** - Full-text search index for efficient searching across clipboard content

### 4.2 Indexing Strategy
- **Primary index:** `content_hash` for duplicate detection (UNIQUE)
- **Secondary indexes:**
  - `timestamp` for chronological sorting
  - `source_app` for app-based filtering
  - `content_type` for type-based filtering
  - `is_favorite` for quick favorite access
  - `created_at` for cleanup queries
- **Full-text index:** On searchable_text column for fast text search

### 4.2.1 UI Framework & Styling

**Tailwind CSS v4 Integration:**
- Framework: Tailwind CSS v4 (latest stable)
- Installation via npm with Electrobun project setup
- Configuration file with custom theme extensions
- Built-in CSS processing with Tailwind CSS v4
- Key features: Utility-first CSS for rapid UI development, dark mode support (class-based), custom color palette (brand colors, semantic colors), responsive design breakpoints, animation utilities, component layer for common patterns, container queries for responsive containers

**Custom Tailwind Theme Elements:**
- Primary color (#6366f1) for main actions and CTAs
- Secondary color (#8b5cf6) for accents and highlights
- Semantic colors: Success (#10b981), Warning (#f59e0b), Danger (#ef4444)
- Dark backgrounds for night mode, Light backgrounds for day mode
- Standardized spacing scale: xs (4px), sm (8px), md (12px), lg (16px), xl (24px), 2xl (32px)
- Consistent border radius values: sm (4px), base (6px), lg (8px), xl (12px)
- Custom animations: fade-in, fade-out, slide-in, scale-up transitions

**Tailwind Conventions:**
- Spacing: Use standardized spacing scale throughout (xs, sm, md, lg, xl, 2xl)
- Colors: Use semantic color names instead of hex values (primary, secondary, success, warning, danger)
- Typography: Consistent font sizes and weights across all UI elements
- Shadows: Light, medium, dark shadow levels for visual hierarchy
- Responsive design: Mobile-first design approach with breakpoints (sm, md, lg, xl)
- Accessibility: Focus states for all interactive elements, sufficient contrast ratios, semantic HTML structure

### 4.2.2 Development Practices with Tailwind CSS

**File Organization:**
- Global Tailwind imports and custom utilities in main styles file
- Reusable component classes using @apply directive for DRY principle
- Component-scoped styling inline in JSX/Vue using utility classes
- No separate CSS files for individual components (everything in utility classes)

**Common Component Classes:**
- Button styles with primary and secondary variants including hover and focus states
- Input field styles with proper border and focus ring handling
- Card styles with elevation and hover effects
- Badge styles for tags and labels with color variants
- All components support dark mode with automatic color adaptation

**Dark Mode Strategy:**
- Use dark: prefix for all dark mode utilities
- Test all components in both light and dark modes for consistency
- Provide sufficient contrast for accessibility (WCAG AA minimum)
- Use semantic colors that adapt to theme automatically
- Visual indicators for theme preference

**Performance Optimization:**
- Purge unused CSS in production build for minimal file size
- Use production mode for minimal CSS output
- Lazy-load Tailwind CSS for non-critical routes
- Enable CSS compression in build process
- Cache generated CSS files for faster loads

### 4.3 Application Management System
- **Capture latency:** <100ms detection of clipboard change
- **Search response:** <200ms for typical search (500+ results)
- **UI responsiveness:** Smooth scrolling with 1000+ entries
- **Memory usage:** <150MB baseline, <300MB with full history
- **Database size:** ~50MB-100MB for 10,000 entries
- **Startup time:** <2 seconds launch to fully functional

### 4.4 Data Storage
- **Location:** `~/.goboard/` (Linux), `C:\Users\[User]\AppData\Local\GoBoard\` (Windows), `~/Library/Application Support/GoBoard/` (macOS)
- **Database file:** `clipboard.db` (SQLite)
- **Config file:** `config.json` (user settings, appearance, monitoring preferences)
- **Shortcuts file:** `shortcuts.json` (custom keyboard shortcuts)
- **Window state file:** `window-state.json` (position, size, UI state)
- **Logs:** `logs/app.log` (application logs)
- **Cache:** `cache/` directory for icons and thumbnails
- **Backups:** `backups/` directory for database backups

**config.json Structure:**
```json
{
  "general": {
    "theme": "dark",
    "language": "en",
    "autoLaunch": true,
    "showNotifications": true,
    "minimizeToTray": true
  },
  "storage": {
    "databasePath": "~/.goboard/clipboard.db",
    "maxEntries": 10000,
    "retentionDays": 30,
    "autoCleanup": true
  },
  "monitoring": {
    "captureInterval": 500,
    "monitorWhenInactive": true,
    "pauseAfterMinutes": 0,
    "ignoreDuplicates": true,
    "minContentSize": 0,
    "excludeApps": [],
    "whitelistMode": false
  },
  "window": {
    "position": "center",
    "positionCustom": null,
    "sizeMode": "remember",
    "rememberSize": true,
    "minWidth": 600,
    "minHeight": 400,
    "stayOnTop": false,
    "showAnimation": true,
    "resizeEnabled": true
  },
  "display": {
    "fontSize": 12,
    "entryHeight": 50,
    "iconSize": 24,
    "previewTruncation": 100,
    "timestampFormat": "relative",
    "compactMode": false
  }
}
```

**shortcuts.json Structure:**
```json
{
  "shortcuts": {
    "toggleWindow": "Ctrl+Alt+V",
    "copyEntry": "Ctrl+Return",
    "addFavorite": "Ctrl+Alt+F",
    "deleteEntry": "Delete",
    "searchFocus": "Ctrl+F",
    "nextEntry": "ArrowDown",
    "previousEntry": "ArrowUp",
    "pauseResume": "Ctrl+Alt+P",
    "openSettings": "Ctrl+Alt+S",
    "clearHistory": "Ctrl+Shift+Delete"
  },
  "profiles": [
    {
      "name": "default",
      "shortcuts": { ... }
    }
  ]
}
```

**window-state.json Structure:**
```json
{
  "x": 100,
  "y": 100,
  "width": 1000,
  "height": 700,
  "maximized": false,
  "lastMonitor": "primary",
  "dividerX": 300,
  "activeTab": "history",
  "scrollPosition": 0,
  "searchQuery": "",
  "selectedFilters": ["type:text"],
  "selectedEntryId": 42,
  "settingsTab": "general",
  "sidebarCollapsed": false
}
```

### 4.5 System Integration
- **Clipboard API:** OS-level clipboard access (node-clipboard or OS integration)
- **System tray:** Native tray icon with context menu
- **Global hotkeys:** Register system-wide keyboard shortcuts
- **Window management:** Minimize to tray, restore on hotkey
- **App detection:** 
  - Windows: Use GetForegroundWindow() API
  - macOS: Use NSRunningApplication API
  - Linux: Use X11/Wayland window manager queries
- **Icon extraction:**
  - Windows: Extract from .exe files
  - macOS: Extract from app bundles
  - Linux: Query freedesktop.org icon theme

### 4.6 Window Management System

#### 4.6.1 Window State Persistence
- **State file:** Store window state in `~/.goboard/window-state.json`
- **Stored properties:**
  - Last position (X, Y coordinates)
  - Last size (width, height)
  - Maximized/normal state
  - Active tab in settings
  - Sidebar collapse state
  - Column widths
  - Scroll position
- **Auto-save:** Update state every time window moved/resized
- **Recovery:** Validate saved coordinates are within screen bounds

#### 4.6.2 Window Positioning Logic
**Position Detection Algorithm:**
```
if (position_setting === 'last_position') {
  if (saved_position_valid_in_current_display) {
    restore_to_last_position()
  } else {
    fallback_to_center()
  }
} else if (position_setting === 'mouse_location') {
  get_cursor_position()
  center_window_on_cursor()
  adjust_for_screen_bounds()
} else if (position_setting === 'center') {
  get_primary_screen_bounds()
  calculate_center_position()
} else if (position_setting === 'custom') {
  use_stored_coordinates()
  validate_against_current_display()
}
```

**Screen Bounds Validation:**
- Detect all connected monitors
- Get primary monitor
- Ensure window visible on current display
- Handle multi-monitor setup transitions
- Fallback to center if no valid position found

#### 4.6.3 Auto-Resize Behavior
**Modes:**
1. **Fit Content:** Window height auto-adjusts to content
   - Calculate content height needed
   - Add padding and header height
   - Cap at max height (80% screen height)
   - Smooth animation transition

2. **Remember Size:** Store and restore last window dimensions
   - Save on window close/move
   - Restore on launch
   - Validate against current screen size

3. **Fixed Size:** User-set dimensions
   - Small (800x600)
   - Medium (1000x700)
   - Large (1400x900)
   - Custom (user input)

4. **Responsive:** Adapt to screen size
   - Mobile-like view on small screens
   - Full layout on large screens
   - Adaptive sidebar collapse

**Dynamic Panel Resizing:**
- Left panel (history list): Adjustable width (drag divider)
- Right panel (preview): Expands to fill available space
- Save divider position in state file
- Syntax highlighting adapts to preview width

#### 4.6.4 Multi-Monitor Support
- **Monitor detection:** Detect all connected displays
- **Persistent positioning:** Remember which monitor window was on
- **Smart recovery:** If monitor disconnected, move to primary
- **Virtual desktops:** 
  - Linux/Windows: Support virtual workspace awareness
  - macOS: Support Spaces
  - Remember workspace where window was last shown
- **DPI awareness:** Scale UI elements for different screen DPI

#### 4.6.5 Window Lifecycle

**On Launch:**
1. Check if app already running
2. Apply position setting logic
3. Apply size setting logic
4. Load UI state (selected entry, search, filters)
5. Show window with fade-in animation
6. Restore focus to previous element

**On Minimize:**
- Save current scroll position
- If "minimize to tray" enabled: hide from taskbar, hide from Alt+Tab
- Save UI state

**On Restore:**
- Restore from saved UI state
- Scroll to last position
- Restore focused element
- Revalidate window position on current display

**On Close/Exit:**
1. Save window position and size
2. Save UI state (search, filters, selected entry)
3. Save database changes
4. Close database connection
5. Exit process

#### 4.6.6 Animation & Transitions
- **Window toggle:** Fade in/out (300ms)
- **Resize animation:** Smooth resize (200ms)
- **Panel expansion:** Slide animation (150ms)
- **Position transition:** Smooth move between positions (200ms)
- **Disable option:** All animations can be disabled in settings for performance

### 4.7 Shortcuts Management System

#### 4.7.1 Shortcut Storage & Validation
- **Storage:** `shortcuts.json` file with version control
- **Default shortcuts:** Built-in defaults if file missing
- **Persistence:** Auto-save on changes
- **Backup:** Keep backup of previous shortcuts file

**Validation Rules:**
- No empty shortcuts
- Prevent duplicate shortcuts (except modifier-only combinations)
- Require at least one modifier key (Ctrl/Alt/Shift/Cmd)
- Validate key names against OS capabilities
- Prevent system-reserved shortcuts (e.g., Alt+Tab on Windows)
- Cross-platform normalization (Cmd on Mac, Ctrl on others)

#### 4.7.2 Global Hotkey Registration
- **Library:** Use `globalShortcut` (Electron) or equivalent in Electrobun
- **Registration:** Register all shortcuts on app startup
- **Error handling:** Fall back to alternative if shortcut conflicts
- **Dynamic update:** Re-register when shortcuts changed in settings
- **Cleanup:** Unregister all shortcuts on app exit
- **OS integration:** Use native APIs for global hotkey support

#### 4.7.3 Conflict Detection
**Detection Algorithm:**
```
on_shortcut_change(newShortcut):
  for each existingShortcut in shortcuts:
    if keys_match(newShortcut, existingShortcut):
      show_conflict_warning(existingShortcut.action)
      return false
  return true
```

**System Reserved Shortcuts:**
- Windows: Alt+Tab, Ctrl+Alt+Delete, etc.
- Mac: Cmd+Tab, Cmd+Space, etc.
- Linux: varies by desktop environment
- Check and prevent registration of reserved keys

#### 4.7.4 Shortcut Recording
**Recording Mode:**
1. User clicks "Record New Shortcut"
2. UI enters recording state (button changes to "Listening...")
3. All keyboard input captured
4. Modifier keys highlighted as pressed
5. First valid combination (Modifier + Key) recorded
6. Automatically exit recording on valid combination or timeout (5 seconds)
7. Display recorded shortcut for confirmation

**Visual Feedback:**
- Highlight keys as user presses them
- Show combination being recorded
- Disable other inputs during recording
- Provide "Cancel" option (Escape key)
- Clear display on invalid attempts

#### 4.7.5 Shortcut Profiles
**Built-in Profiles:**
- **Default:** Standard shortcuts optimized for cross-platform
- **Vim-like:** Shortcuts similar to Vim editor
- **Emacs-like:** Shortcuts similar to Emacs
- **Custom:** User-created profiles

**Profile Management:**
- Save current shortcuts as new profile
- Load preset profile (with confirmation)
- Export profile to file
- Import profile from file
- Rename/delete custom profiles

#### 4.7.6 Platform-Specific Handling
**Windows:**
- Ctrl, Shift, Alt modifiers
- Function keys F1-F12
- Reserved: Win+X combinations
- Check for IME (Input Method Editor) conflicts

**macOS:**
- Cmd (⌘), Option (⌥), Shift, Ctrl modifiers
- Reserved: Cmd+Space (Spotlight), Cmd+Tab (App Switcher)
- Support both Cmd and Ctrl for cross-platform keys

#### 4.7.6 Platform-Specific Handling
- **Windows:**
  - Ctrl, Shift, Alt modifiers
  - Function keys F1-F12
  - Reserved: Win+X combinations
  - Check for IME (Input Method Editor) conflicts

**macOS:**
- Cmd (⌘), Option (⌥), Shift, Ctrl modifiers
- Reserved: Cmd+Space (Spotlight), Cmd+Tab (App Switcher)
- Support both Cmd and Ctrl for cross-platform keys

**Linux:**
- Ctrl, Shift, Alt, Super modifiers
- Varies by desktop environment (GNOME, KDE, etc.)
- Fallback handling for DE-specific conflicts

### 4.8 Settings Management System

#### 4.8.1 Settings Architecture
**Settings Layers:**
1. **Defaults:** Hard-coded application defaults
2. **Config file:** User settings from `config.json`
3. **Runtime override:** Settings changed during session
4. **Persistence:** Auto-save to disk on change

**Loading Priority:**
```
Load Defaults
├─ Override with config.json if exists
├─ Override with runtime changes
└─ Handle invalid values with fallback
```

#### 4.8.2 Settings Validation
- **Type validation:** Ensure correct data types
- **Range validation:** Min/max checks for numeric values
- **Path validation:** Verify file/folder paths exist and accessible
- **Shortcut validation:** Check shortcut combinations valid
- **Enum validation:** Ensure dropdown values in allowed list
- **Auto-repair:** Attempt to fix invalid settings, log errors

#### 4.8.3 Settings Change Handling
**On Setting Change:**
1. Validate new value
2. Update in-memory config
3. Trigger relevant system updates:
   - Re-register shortcuts if shortcuts changed
   - Restart clipboard monitor if interval changed
   - Reposition window if position setting changed
   - Apply theme if appearance changed
4. Save to config.json
5. Provide user feedback (toast notification)

**Deferred Changes:**
- Some settings require restart (database path)
- Show "Restart Required" badge
- Disable apply button if critical settings changed

#### 4.8.4 Settings Backup & Recovery
- **Auto-backup:** Create backup before major changes
- **Backup location:** `~/.goboard/backups/config-backup-[timestamp].json`
- **Max backups:** Keep last 10 backups
- **Recovery UI:** Option to restore from backup in settings
- **Export:** User can export settings to file
- **Import:** User can import settings from file
- **Merge on import:** Option to merge or replace settings

#### 4.8.5 Settings Sync & Transfer
- **Export format:** JSON with version information
- **Import validation:** Verify exported settings file valid
- **Version compatibility:** Handle older settings versions
- **Migration:** Auto-migrate settings on version updates
- **Cloud sync (future):** Prepare for cloud sync capability

#### 4.8.6 Settings UI State Management
**Saved in window-state.json:**
- **Active settings tab:** Remember which tab was open
- **Scroll position:** In each settings tab
- **Expanded sections:** Which collapsible sections open
- **Search query:** If settings searchable
- **Advanced mode:** Remember if advanced settings shown

---

## 5. User Interface Design

### 5.1 Tailwind CSS v4 Styling Strategy

**Design System:**
- **Breakpoints:** Mobile-first (default, sm: 640px, md: 768px, lg: 1024px, xl: 1280px)
- **Color Palette:** Primary (#6366f1), Secondary (#8b5cf6), Success (#10b981), Warning (#f59e0b), Danger (#ef4444)
- **Dark Mode:** Enabled with `class` strategy (user toggle)
- **Spacing:** xs (4px), sm (8px), md (12px), lg (16px), xl (24px), 2xl (32px)
- **Typography:** Font stack optimized for readability
- **Shadows:** Light (subtle), medium (default), dark (prominent)
- **Transitions:** 200ms-300ms for smooth interactions

**Component Approach:**
- Use Tailwind's @apply directive for reusable components
- Create component classes: .btn-primary, .input-field, .card, etc.
- Maintain consistency across all UI elements
- Support both light and dark themes seamlessly

### 5.2 Main Window Layout

**Left Sidebar - History List:**
- Search bar with magnifying glass icon for finding clipboard entries
- Filter dropdown to filter by content type (Text, URL, Code, Image, etc.)
- Favorites toggle button to show only starred entries
- Settings button to access application settings
- Scrollable history list displaying entries in reverse chronological order

**History Entry Item Design:**
Each entry shows a favorite star button (toggles on hover), app icon with name and timestamp, content type badge, truncated content preview, and a context menu button (hidden until hover)

**Right Panel - Content Preview:**
- Header with "Preview" title and action buttons (Copy, Delete)
- Full content display area with syntax highlighting for code
- Image thumbnails and rich content rendering
- Metadata details section showing source app, window title, timestamp, content type, size, and copy count
- Dark mode support with proper contrast

**System Tray Menu:**
Recent clipboard entries for quick access, toggle monitoring button, open main window option, favorites submenu, settings shortcut, and exit button

### 5.3 Application Selection Modal

**Modal Structure and Features:**

**Modal Header:**
- Title indicating the current filtering mode (Include/Exclude applications)
- Close button in top-right corner
- Gradient background using primary and secondary brand colors

**Search and Filter:**
- Search bar with magnifying icon to filter applications by name
- Real-time search with debouncing for performance

**Application List Organization:**
The modal organizes applications into collapsible sections:
- Running Applications section showing currently active apps with green indicator dot
- Recently Used section showing apps used within the last period
- All Applications section with complete list of installed applications
- Each section can be expanded/collapsed by clicking the section header

**Application Items:**
Each app item displays:
- Checkbox for selection/deselection
- Application icon (16x16 or 24x24 pixels)
- App name and file path
- Usage statistics (copy count, last used time)
- Status badge showing inclusion/exclusion status

**Modal Footer:**
- "Browse" button to manually select executable from file system
- "Custom" button to manually enter app details
- "Cancel" button to close without saving
- "Save Selection" button to apply changes with checkmark icon

### 5.4 Settings Window - Monitoring Tab

**Settings Tab Structure:**
The settings window uses a tabbed interface with multiple sections accessible via tab navigation

### 5.5 Interaction Patterns

**Entry Management:**
- **Click entry:** Show full preview in right panel
- **Double-click entry:** Copy to clipboard automatically
- **Drag entry:** Drag content to other applications
- **Right-click entry:** Context menu (copy, delete, favorite, add note)
- **Keyboard navigation:** Arrow keys to browse, Enter to select, Del to remove

**App Selection Modal Interactions:**
- **Search apps:** Type in search box to filter apps (debounced)
- **Expand/collapse sections:** Click section headers to show/hide apps
- **Multi-select:** Check/uncheck app checkboxes
- **Browse for app:** Click "Browse" button to file picker
- **Custom app entry:** Click "Custom" to manually enter app
- **Apply selection:** Click "Save Selection" to apply changes
- **Running apps badge:** Green dot indicates currently running apps
- **Selection summary:** Shows count of included/excluded apps

**Shortcuts Management:**
- **Edit shortcut:** Click "Edit" button in shortcuts tab
- **Record shortcut:** Click "Record New Shortcut" button, app listens for key combination
- **Visual feedback:** Keys pressed displayed in real-time
- **Conflict detection:** Shows warning if shortcut already assigned
- **Test shortcut:** Immediate feedback if shortcut works
- **Keyboard listener:** Support for Ctrl, Shift, Alt, Cmd combinations
- **Key combinations:** Allow 2-4 key combinations (Ctrl+Shift+Alt+V, etc.)

**Window Interaction:**
- **Drag to move:** Click and drag title bar to reposition
- **Drag to resize:** Drag window edges/corners to resize (if resizing enabled)
- **Drag panel divider:** Click and drag between history/preview panels to adjust width
- **Double-click title bar:** Maximize/restore window
- **Settings button:** Opens settings in new window
- **Quick hotkey:** System-wide hotkey to show/hide main window

**Settings Interaction:**
- **Tab navigation:** Click tabs or use Ctrl+Tab to switch tabs
- **Slider controls:** Drag sliders or click to set values with visual feedback
- **Dropdowns:** Click to open, arrow keys to select, Enter to confirm
- **Checkboxes:** Single click to toggle, visual state change
- **Radio buttons:** Click to select one option, highlights selected
- **Text fields:** Type to enter custom values, real-time validation
- **Browse button:** Click to select file/folder, shows path
- **Range input:** Shows current value next to slider
- **Hover states:** Settings cards highlight on hover
- **Save/Cancel:** Changes not applied until "Save" clicked
- **Reset button:** Restore to defaults (with confirmation)

---

## 6. Performance & Optimization

### 6.1 Speed Optimizations
- **Lazy loading:** Load history in chunks as user scrolls
- **Virtual scrolling:** Render only visible items in large lists
- **Search debouncing:** Wait 300ms after user stops typing before searching
- **Caching:** Cache recent searches and app icons
- **Database query optimization:** Use prepared statements, proper indexing
- **Content truncation:** Store full content, display preview intelligently

### 6.2 Memory Management
- **Limit in-memory cache:** Keep only recent 100 entries in memory
- **Garbage collection:** Periodic cleanup of old entries (configurable)
- **Image optimization:** Store thumbnails, not full resolution
- **Content compression:** Optional compression for very large entries

### 6.3 Battery & System Impact
- **Efficient monitoring:** Use OS-level clipboard events instead of polling when possible
- **Background priority:** Run at low OS priority to minimize system impact
- **Configurable intervals:** Allow users to adjust capture frequency
- **Pause when idle:** Optional pause monitoring after X minutes of inactivity

---

## 7. Privacy & Security

### 7.1 Data Security
- **No cloud storage:** 100% local operation
- **No telemetry:** No data collection or analytics
- **No networking:** No internet connections made
- **Local encryption:** Optional SQLite encryption (SQLCipher)
- **Sensitive data detection:** Flag and warn on API keys, tokens, passwords
- **Secure deletion:** Overwrite entries on permanent delete

### 7.2 Access Control
- **File permissions:** Restrict database file to current user only
- **Memory protection:** Don't log sensitive content
- **User awareness:** Show clear warnings when sensitive data detected

---

## 8. Non-Functional Requirements

### 8.1 Reliability
- **Crash recovery:** Automatic recovery from unexpected shutdown
- **Data integrity:** Transaction-based database operations
- **Error logging:** Comprehensive error logs for debugging
- **Graceful degradation:** Handle clipboard API failures gracefully

### 8.2 Maintainability
- **Code structure:** Modular architecture (services, UI, DB layers)
- **Testing:** Unit tests for core functions, E2E tests for workflows
- **Documentation:** Inline code comments, API documentation
- **Version control:** Git-based version management

### 8.3 Scalability
- **Growing history:** Support 50,000+ entries without significant slowdown
- **Large content:** Handle large text blocks (>1MB) efficiently
- **Concurrent operations:** Thread-safe database access

---

## 9. Success Metrics

- **Capture accuracy:** 99%+ of copy events detected
- **Search speed:** <200ms for most searches
- **Uptime:** 99%+ reliability in long-running sessions
- **Memory stability:** <5MB memory growth per hour
- **User engagement:** Frequent use of history/search features
- **Error rate:** <0.1% of operations fail

---

## 10. Future Enhancements (Phase 2+)

- **Cloud sync (optional):** Encrypted cloud backup option
- **Cross-device sync:** Sync between multiple computers
- **Advanced UI:** Enhanced visualization for different content types
- **Text transformation:** Built-in text editing tools
- **Sharing:** Secure sharing of clipboard entries
- **Browser extension:** Direct integration with web browsers
- **Mobile app:** Companion mobile clipboard viewer
- **Plugins:** Third-party plugin support
- **OCR:** Extract text from images in clipboard
- **Language translation:** Quick translate of copied content

---

## 11. Release Plan

### MVP (Version 1.0)
- Clipboard monitoring and history
- Basic search and filtering
- Content type detection
- App detection with icons
- Favorites system
- Duplicate detection
- Application filtering (whitelist/blacklist modes)
  - Running apps discovery
  - Recently used apps
  - Manual app selection
- Modern UI with **Tailwind CSS v4**
  - Light/dark theme support
  - Responsive design
  - Smooth animations and transitions
  - Custom color palette
- System tray integration
- Keyboard shortcuts with edit functionality
- Window state persistence and positioning
- Settings window with core options:
  - General (theme, language, notifications)
  - Storage (database path, retention)
  - Keyboard shortcuts with edit + conflict detection
  - Window behavior (position, size, auto-resize)
  - Monitoring (app filtering, capture interval)
  - Display (font, theme, appearance)
- Shortcut recording and conflict detection
- App registry with usage statistics

### V1.1
- Advanced search filters and syntax
- Duplicate detection and merge functionality
- Enhanced app filtering:
  - Custom app patterns with regex support
  - App categories and grouping
  - Smart app suggestions based on usage
- Improved Tailwind styling:
  - Additional theme presets
  - Custom color configuration UI
  - Advanced animations
- Keyboard shortcut profiles (Vim-like, Emacs-like)
- Settings export/import with migration
- Performance monitoring dashboard
- Update checker and auto-updater

### V1.2
- Bulk operations
- Export/import history (CSV, JSON)
- Advanced settings:
  - Custom color schemes
  - Keyboard shortcut groups
  - Conditional automation rules
  - Window animation controls
  - Advanced monitoring filters
- Theme customization (color picker)
- Settings backup and restore
- Workspace-specific settings
- Performance optimization

### V2.0
- Cloud sync (optional)
- Advanced content preview (syntax highlighting, image rendering)
- Text transformation tools
- Browser extension

---

## 12. Risks & Mitigation

| Risk | Impact | Mitigation |
|------|--------|-----------|
| Clipboard API limitations across OS | High | Research OS APIs early, support fallbacks |
| Database corruption | High | Implement transactions, backup mechanism |
| Memory leaks in long-running app | High | Rigorous testing, memory profiling |
| App detection failures | Medium | Provide manual source entry, caching |
| Privacy concerns (storing clipboard) | High | Clear communication, open-source consideration |
| Performance degradation with large DB | Medium | Indexing, query optimization, cleanup policies |
| Global hotkey conflicts | High | Comprehensive conflict detection, fallback registry |
| Window position invalid on monitor disconnect | Medium | Validate bounds, fallback to center/default |
| Settings corruption | Medium | Auto-backup, version control, recovery mechanism |
| Shortcut recording failures (IME input) | Medium | Skip recording during IME, manual entry option |
| Multi-monitor DPI scaling issues | Medium | Test on various DPI settings, adaptive UI |
| Platform-specific shortcut incompatibility | Medium | Pre-test shortcuts on each platform, provide alternatives |
| App filtering performance with 1000+ apps | Medium | Lazy load app list, efficient search/filter algorithm |
| Icon extraction failures | Medium | Fallback to generic app icon, cache results |
| Regex pattern matching in custom apps | Medium | Validate patterns, provide escape mechanism |
| Whitelist/Blacklist toggle confusion | Medium | Clear documentation, visual indicators, tooltips |

---

## 13. Glossary

- **Clipboard:** Temporary storage for copy/paste operations
- **Content type:** Category of clipboard data (text, URL, code, etc.)
- **Entry:** Single clipboard history record
- **Deduplication:** Process of identifying and managing duplicate entries
- **Hotkey:** System-wide keyboard shortcut
- **System tray:** Notification area in OS taskbar
- **Foreground window:** Currently active application window
- **Hash/Checksum:** Unique identifier for content (for duplicate detection)
- **Global hotkey:** Keyboard shortcut active even when app not focused
- **Window state:** Saved position, size, and UI state of window
- **Monitor bounds:** Screen dimensions and position in multi-monitor setup
- **DPI scaling:** Adjustment for screen pixel density
- **IME:** Input Method Editor for international text input
- **Virtual desktop:** Multiple workspaces on same display
- **Profile:** Pre-configured set of shortcuts or settings
- **Shortcut conflict:** Two shortcuts registered to same key combination
- **Key combination:** Multiple keys pressed together (Ctrl+Alt+V)
- **State persistence:** Saving and restoring application state across sessions
- **Settings backup:** Exported configuration for recovery or transfer

---

**Document Version:** 1.0
**Last Updated:** October 2025
**Status:** Ready for Development