# GoBoard - Product Requirements Document

## Executive Summary

GoBoard is a cross-platform clipboard manager application that enhances the native clipboard functionality across macOS, Windows, and Linux. It provides advanced features for managing clipboard history, organizing content, and improving productivity through intelligent search, filtering, and quick-paste capabilities.

**Supported Platforms:** macOS, Windows, Linux
**License Model:** Freemium with optional pro license
**Primary Use Case:** Clipboard history management and content organization

---

## 1. Core Features

### 1.1 Clipboard History Management
- **Description:** Automatically captures and stores all clipboard content without user intervention
- **Cross-Platform Implementation:**
  - **macOS:** Native clipboard monitoring via NSPasteboard API
  - **Windows:** Clipboard listener using Win32 API
  - **Linux:** Implement using X11/Wayland clipboard protocols
- **Functionality:**
  - Stores unlimited clipboard history
  - Displays timestamp for each clipboard entry
  - Tracks source application that copied the content
  - Prevents capture from ignored applications
  - Maintains history across application restarts

### 1.2 History Item Viewing and Management
- Display clipboard history in a dedicated window
- View item details: source app, content type, copy count, item size
- Support for customizable window locations (6 position presets)
- Resizable window with minimum constraints (500x500 pixels for macOS, scalable for other platforms)
- Pin/unpin window to keep always on top
- Sound effects on new clipboard entries (configurable)

### 1.3 Advanced Search and Filter
- **Search Functionality:**
  - Full-text search across clipboard history
  - Search highlighting in results
  - Real-time search as user types
  - Search bar maintains focus for quick access
  - Clear search history option
  
- **Filter Options:**
  - Filter by source application
  - Filter by content type (text, images, files, links, colors, emails)
  - Filter by tags/favorites
  - Remove empty source apps from filter sidebar after merging items

---

## 2. Content Type Support

### 2.1 Text Content
- Store and manage text clipboard entries
- Display text content with wrapping (handle line breaks with ↵ symbol)
- Multi-line text handling
- Support for special characters and Unicode
- Text format preview in history list

### 2.2 Rich Text and HTML Support
- Support Rich Text Format (RTF) content
- HTML content capture and display
- Preserve formatting: fonts, colors, and styles
- Switch between format representations in preview panel
- Individual format editing capability
- Figma objects support (HTML format)

### 2.3 Image Support
- Capture and store image clipboard entries
- Thumbnail preview in history list
- High-resolution image preview in details panel
- OCR capability: search for text within images
- Save images as PNG files
- Support for image URLs vs actual image data differentiation
- Fixed caching to ensure up-to-date previews

### 2.4 File and Folder Support
- Remember all files and folders copied to clipboard
- Display file/folder names and paths
- Highlight missing files/folders (deleted/moved) with gray indicator
- Intelligent file paste behavior (similar to native Finder behavior)
- Multi-file paste handling with replace dialog support
- Paste Path to {APP_NAME} command
- Copy Path to Clipboard command

### 2.5 Link and URL Support
- Advanced link preview functionality
- Auto-fetch link metadata: title, description, image
- Link preview caching for performance
- Authentication support for protected pages
- Internal web browser for link verification
- Open link in default system browser
- YouTube video handling (prevent auto-play on copy)

### 2.6 Color Support
- Identify and capture color values from clipboard
- Support multiple color formats: HEX, RGB, HSL, etc.
- Color preview display
- Color naming via Name That Color (NTC) format integration
- Visual color representation in history

### 2.7 Email Support
- Email address identification and capture
- Grouping of email addresses
- Quick copy/paste of email addresses

---

## 3. Organization and Management

### 3.1 Favorites System
- Mark frequently used items as favorites
- Quick access to favorite items
- Preserve favorites when clearing entire history
- Add/remove multiple items from favorites in batch operations
- Favorite item indicator in history list

### 3.2 Tagging System
- Assign custom tags to clipboard items
- Filter history by tags
- Tag-based organization
- Maintain tags when clearing history
- Support multiple tags per item

### 3.3 Custom Titles
- Assign custom titles to clipboard items for easy identification
- Searchable custom titles
- Override default content preview with custom title

### 3.4 Sorting Options
- Sort clipboard history by:
  - Last Copy Time (default)
  - First Copy Time
  - Number of Copies (most duplicated items)
  - Item Size (largest/smallest items)
  - Reverse sorting available for each criterion
- Persistent sort preference

---

## 4. Quick Access and Shortcuts

### 4.1 Global Keyboard Shortcuts
- Customizable keyboard shortcut to open clipboard history
- Quick paste shortcuts: ⌘1-9 (or platform equivalent) for first 9 items
- Paste Next Item: advance through history without opening window
- Paste Previous Item: move backward through history
- Pause/Resume GoBoard: ⌘P or custom shortcut
- Format Text action trigger
- Show More Actions: ⌘K or custom shortcut
- Multiple window close methods: Esc, ⌘W, or custom shortcut
- Select all history items: ⌘A or Ctrl+A

### 4.2 Command Palette
- Universal commands menu (⌘K or configurable)
- Quick search for available actions
- Display command keyboard shortcuts
- Available commands include:
  - Paste Object
  - Save Image as File
  - Open with (file/image)
  - Format Text
  - Paste Path
  - Copy Path
  - Merge items
  - Split items

### 4.3 Quick Paste
- Mouse click to paste clipboard item directly
- Configurable double-click behavior (direct paste or select)
- Configurable command number shortcut behavior
- Action after paste: press Enter, Tab, or do nothing
- Skip pinned favorites when using paste-next feature

---

## 5. Text Formatting

### 5.1 Text Formatting Options
- Make text lowercase
- Make text uppercase
- Capitalize words
- Remove extra whitespace
- Trim leading/trailing whitespace
- Additional format options as needed

### 5.2 Format Workflow
- Format text before pasting to active application
- Option to save formatted text back to clipboard
- Quick access via Commands menu
- Format and paste in single action

---

## 6. Advanced Features

### 6.1 Multiple Selection and Batch Operations
- Select multiple items from history
- Paste multiple items at once
- Delete multiple items in batch
- Add/remove multiple items from favorites
- Merge multiple text items into single item
- Improved performance for batch deletion

### 6.2 Split Text Items
- Split multi-line text items into individual items
- Line-by-line separation
- Useful for copying multiple related items at once

### 6.3 Copy and Merge
- Automatically append copied text to previous item
- Create concatenated text items without manual merging
- Useful for collecting multiple text snippets

### 6.4 Open Original Location
- Find specific item in clipboard history
- Open item in original position
- Discover surrounding context items
- Navigate through related items

### 6.5 Paste to Other Applications
- Paste clipboard content directly to active application window
- Accessibility permission handling:
  - Check permissions on first app launch
  - Re-check when pasting to other applications
  - Prompt user to grant accessibility access if needed
- Cross-application paste support

### 6.6 Window Position Memory
- Remember window location and size between sessions
- Support external display add/remove without breaking position memory
- Configurable window open locations:
  - Last location on active screen (default)
  - Center of active screen
  - Center of active window
  - Screen with mouse pointer
  - Mouse pointer location
  - Text caret location

### 6.7 Application Filtering
- Configure applications to ignore during clipboard monitoring
- Prevent sensitive data capture from password managers, banking apps, etc.
- Manage ignored applications list in settings
- Auto-remove from filter sidebar when ignored

### 6.8 Pause and Resume
- Pause GoBoard to stop capturing clipboard content
- Resume capturing with single action
- Useful for privacy-sensitive copy operations
- Global keyboard shortcut for quick toggle

---

## 7. Preview and Details Panel

### 7.1 Preview Panel
- Display content preview for selected item
- Switch between format representations (for RTF/HTML)
- Show color previews
- Display link previews with metadata
- Show file/folder information
- Toolbar with item-specific actions
- Details pane showing:
  - Source application
  - Content type
  - Number of copies
  - Item size
  - Timestamps
  - Custom title (if assigned)

### 7.2 Quick Look Integration
- Open Quick Look preview with ⌘L (or platform equivalent)
- Native file preview functionality
- Quick file inspection without opening full application

---

## 8. Localization

### 8.1 Supported Languages
- English (United States)
- English (United Kingdom)
- German
- Italian
- Portuguese (Brazil)

### 8.2 Platform-Specific Localization
- Full UI translation for all supported platforms
- Date/time formatting per locale
- Number formatting per region
- Keyboard shortcut symbols adapted to platform conventions

---

## 9. Update and Maintenance

### 9.1 Automatic Updates
- Check for updates in background
- Automatic download and installation
- User notification when update is ready
- Update button in About dialog
- Manual check for updates in Settings

### 9.2 Auto-Update Configuration
- Enable/disable automatic updates in Settings
- Background installation with user notification
- Version history tracking

### 9.3 Platform-Specific Updates
- macOS compatibility with latest OS versions (macOS 26 Tahoe support documented)
- Windows version compatibility management
- Linux distribution support matrix

---

## 10. User Interface and Experience

### 10.1 Visual Design Philosophy
- Vibrancy effect on main windows (macOS-native, platform equivalents for Windows/Linux)
- Highlight search matches in results
- Gray highlighting for missing files/folders
- Primary/secondary button styling improvements
- Context menu for history items
- Dropdown menu with actions (Actions popup)
- Native platform aesthetics and conventions respected
- Minimal but functional design approach
- High contrast for readability
- Subtle animations for state transitions

### 10.2 Menu Bar Integration
- Menu bar icon for quick access
- Hold Option key to show context menu (macOS)
- Menu bar hide option
- Settings accessible from Actions menu
- Open Settings shortcut: ⌘, (platform equivalent)
- Icon design: Simple, monochromatic, scalable
- Tooltip support on menu bar hover

### 10.3 Window Management
- Welcome window for first-time users
- Settings dialog with multiple tabs
- About dialog with update information
- Feedback message dialog
- License activation UI
- End of trial notification

### 10.4 Accessibility
- Keyboard-only navigation support
- Accessibility permissions checking and management
- Focus management in search bar
- Screen reader compatibility (platform-dependent)
- High contrast mode support
- Text scaling support
- Tab order logical and intuitive

---

## 10.5 Detailed UX & UI Layout

### 10.5.1 Main Clipboard History Window

**Window Structure:**
The main application window is divided into three primary sections: header, main content area, and optional details panel.

**Header Section:**
- Top navigation bar containing search functionality, window controls, and menu access
- Search bar positioned prominently with full width or near full-width
- Search input field with placeholder text: "Search clipboard history..."
- Real-time character count as user types (optional feature)
- Clear search button (X icon) visible only when search contains text
- Help tooltip on search icon
- Menu icon (hamburger or three-dots) for additional options

**Main Content Area (Left/Center):**
- Scrollable list of clipboard history items stacked vertically
- Each history item displays as a card or row with:
  - **Thumbnail/Icon:** 16x16 or 24x24 pixel content icon or preview thumbnail (smaller for text, actual image thumbnail for images)
  - **Primary Content Preview:** First 100-150 characters of text content, or image preview
  - **Secondary Info:** Display line with metadata (source app icon + app name, copy count indicator, timestamp in relative format like "2 min ago")
  - **Favorite Indicator:** Star icon or badge when item is marked as favorite
  - **Tag Pills:** Colored badges showing assigned tags (if any)
  - **Item Hover State:** Subtle background change or border highlight to indicate interactivity
  - **Status Indicator:** Gray overlay or badge for missing files/folders

**List Item Interactions:**
- Single click to select item and populate details panel
- Double-click behavior configurable (direct paste or select)
- Right-click to open context menu
- Keyboard navigation with arrow keys
- Multi-select with Shift+Click or Ctrl/Cmd+Click
- Select All with Ctrl/Cmd+A

**Filter Sidebar (Optional Right Section):**
- Collapsible sidebar showing filter options
- Section headers: "Content Type", "Source Applications", "Tags"
- Checkbox-style filters with count indicators (e.g., "Text (24)", "Images (8)")
- Expand/collapse toggle per section
- "Clear All Filters" button at bottom
- Sidebar width resizable

**Footer Section:**
- Display count of items in current view: "Showing 24 of 156 items"
- Action buttons for batch operations
- Delete selected, Add to favorites, Open with options

### 10.5.2 Details/Preview Panel

**Location:** Right side of window (resizable, can be hidden)

**Content Display:**
- Switches based on selected item content type
- **Text Items:** Full text displayed in monospace font, word-wrapped, with syntax highlighting for code (optional)
- **Images:** Full preview thumbnail, resolution displayed, "Save as PNG" button
- **Files/Folders:** File/folder icon, full path, file size, date modified, "Open with..." options
- **Links:** Thumbnail image, title, description, domain, "Open in Browser" button
- **Colors:** Large color swatch, multiple format displays (HEX #FFFFFF, RGB 255,255,255, HSL 0,0%,100%), color name in NTC format
- **HTML/RTF:** Rendered preview with formatting preserved, "Edit in Text" toggle

**Metadata Strip:**
Below main content, always visible:
- Copy count with visual indicator (e.g., badge "Copied 5 times")
- Source application name and icon
- Content type label (Text, Image, File, Link, Color, Email)
- Item size (e.g., "2.3 KB")
- First copied timestamp
- Last copied timestamp
- Custom title field (editable inline)
- Tag management area (add/remove tags)

**Action Toolbar:**
Horizontal button row with icons and text labels:
- Copy to Clipboard button (primary action)
- Paste to Active App button (secondary action)
- Edit button (for text, RTF items)
- Format Text dropdown
- Open with... (for files/links)
- Save as... (for images/files)
- Share menu
- More actions menu (three dots)

### 10.5.3 Search Interface

**Search Bar Interaction Flow:**
1. User clicks search bar or uses global keyboard shortcut
2. Cursor appears in search field with focus ring
3. Placeholder text "Search clipboard history..." remains visible until typing starts
4. As user types, results update in real-time with debounce (50-100ms)
5. Matching text highlights in result items
6. Search matches highlighted with colored background (contrasting but not jarring)
7. Result count displayed next to search field or below it
8. "No results found" message when search returns empty
9. Suggestion list appears (optional): recent searches, popular items, trending tags
10. Clear search button (X) appears when text entered
11. Click X or press Escape to clear and reset view

**Search Scope:**
- Search title and content of history items
- Searchable fields: item content, custom titles, source app names, tags
- Optional advanced search with operators: "from:app", "type:image", "tag:work"

### 10.5.4 Filter Interface

**Filter Sidebar Layout:**
- **Content Type Filter Section:**
  - Checkbox list: Text, Images, Files/Folders, Links, Colors, Emails
  - Each with count (e.g., "Images (12)")
  - Select multiple types to show combined results
  - "Select All" and "Clear All" quick actions

- **Source Applications Section:**
  - Dynamic list populated from history sources
  - Alphabetically sorted
  - Search field to find specific app
  - Checkboxes for selection
  - Recently used apps listed first (optional)
  - App icon next to name

- **Tags Section:**
  - Browseable list of all tags in use
  - Sorted by frequency or alphabetically
  - Count of items per tag
  - Color-coded tag pills matching history item tags
  - "Manage Tags" option to edit/delete tags

- **Favorites Filter:**
  - Toggle to show only favorite items
  - Indicates current favorite count

**Filter Application:**
- Filters apply immediately on selection (no apply button needed)
- Multiple filter selections use AND logic (item must match all selected filters)
- Active filters highlighted or indicated with badge count
- "Clear All Filters" button easy to access
- Visual indication of active filter state

### 10.5.5 Sorting Interface

**Access Point:** Dropdown menu in header or settings panel

**Sorting Options Display:**
- Radio button list (only one sort method active at a time)
- Options presented as:
  - Last Copied (default, newest first)
  - First Copied (oldest first)
  - Most Copied (frequency)
  - Size (largest to smallest)
  - Reverse Sort toggle checkbox to flip direction

**Sort Order Persistence:**
- Current sort order visually indicated with arrow (↑ for ascending, ↓ for descending) next to active option
- User preference saved automatically
- Sort order applied dynamically to entire list

### 10.5.6 Context Menu (Right-Click)

**Menu Structure:**
Floating context menu appears near cursor with options grouped logically:

- **Primary Actions:**
  - Copy to Clipboard
  - Paste to Active App
  - Edit (for text items)

- **Formatting Actions:**
  - Format Text → submenu with lowercase, UPPERCASE, Capitalize, etc.
  - (Hidden for non-text items)

- **Organization:**
  - Add to Favorites / Remove from Favorites (toggle based on state)
  - Add Tag → submenu with checkboxes of existing tags + "Create New Tag" option
  - Assign Custom Title

- **File-Specific Actions:**
  - Open with... → submenu with default app + other available apps
  - Show in Finder (macOS) / Show in Explorer (Windows) / Show in Files (Linux)
  - Copy Path
  - Reveal Original Location (if possible)

- **Link-Specific Actions:**
  - Open in Default Browser
  - Open in Internal Web Browser
  - Copy URL

- **Image-Specific Actions:**
  - Save as PNG...
  - Copy Text from Image (if OCR available)

- **Utility:**
  - Delete
  - Duplicate

**Menu Behavior:**
- Menu closes after selection
- Disabled options grayed out (not selectable)
- Option availability depends on content type
- Keyboard shortcuts listed next to applicable actions

### 10.5.7 Multiple Selection UI

**Selection Indicator:**
- Checkboxes appear on left of each history item when multi-select mode active
- Checkbox appears on hover or when any item selected
- Selected items show different background color
- Count badge shows "3 items selected"

**Batch Action Toolbar:**
When items selected, action bar appears showing:
- Selected item count: "3 items selected"
- Delete button with confirmation
- Add to Favorites button
- Remove from Favorites button
- Merge Items button (for text items only)
- Split Items button (for multi-line text)
- More options menu

**Merge Workflow:**
- User selects multiple text items
- Clicks "Merge Items"
- Dialog appears asking for separator (newline, space, comma)
- Preview of merged result shown
- Confirm/Cancel buttons
- Merged item created and added to history

**Split Workflow:**
- User selects multi-line text item
- Clicks "Split Items"
- Dialog appears confirming split operation
- Shows number of resulting items (e.g., "This will create 5 new items")
- Confirm/Cancel buttons
- Split items added to history

### 10.5.8 Settings Window

**Structure:** Tab-based interface with navigation on left side (vertical) or top (horizontal)

**Tab Layout:**
1. **General Tab**
   - Sound effects toggle with preview button
   - Auto-check for updates checkbox
   - Update frequency dropdown (daily, weekly, monthly)
   - Auto-install updates checkbox
   - Menu bar icon visibility toggle
   - Launch on system startup checkbox
   - Theme selector (Light, Dark, System Default)

2. **History Tab**
   - Auto-clear history toggle with time interval dropdown
   - Keep favorites when clearing checkbox
   - Keep tagged items checkbox
   - Clear search after paste checkbox
   - Double-click behavior: (radio buttons) Direct Paste / Select Item
   - Command number shortcut behavior: (radio buttons) Direct Paste / Select Item
   - Max history items to store (number input with slider)

3. **Keyboard Shortcuts Tab**
   - Searchable list of all shortcuts
   - Each shortcut shows current binding in editable field
   - "Click to change" hint on hover
   - Visual indicator when shortcut has conflict
   - Reset Individual Shortcut button
   - Reset All Shortcuts button
   - Preset shortcuts list for reference

4. **Privacy Tab**
   - Accessibility permission status with "Grant Permission" button
   - Ignored applications list
   - Add app by name or browse button
   - Remove individual apps with X button
   - VPN warning section with information

5. **About Tab**
   - App logo and name
   - Version number with build info
   - Check for Updates button
   - Update status message
   - License status section (Trial / Active License / License Expired)
   - Activate License button
   - License key display (masked for security)

**Settings Navigation:**
- Tab buttons clearly labeled and organized
- Current tab highlighted with underline or background color
- Scrollable content area if tab content exceeds window height
- Save automatically on change (no explicit Save button needed)
- Cancel button at bottom to close without saving (if changes made)

### 10.5.9 Dialogs and Modals

**License Activation Dialog:**
- Centered modal overlay
- Heading: "Activate License"
- Description text explaining why license needed
- License key input field with clear label
- Activate button (primary) and Cancel button (secondary)
- Error message display area (red text)
- Success confirmation: "License activated successfully" with option count

**Welcome Window (First Launch):**
- Large welcome graphic or illustration
- Heading: "Welcome to GoBoard"
- Three-step walkthrough:
  1. "Clipboard is Now Saved" - explanation with icon
  2. "Organize Your History" - explanation with icon
  3. "Keyboard Shortcuts for Speed" - explanation with icon
- "Get Started" button (primary)
- "Learn More" link to help docs
- "Skip Tutorial" button

**About Window:**
- App icon (large, 128x128 or larger)
- App name and version ("GoBoard v1.26.0")
- Copyright and creator info
- Link to website
- Link to support/feedback
- Check for Updates button
- License information section

**End of Trial Notification:**
- Modal dialog appearing on app launch near trial end
- Heading: "Trial Period Ending"
- Message with remaining days
- "View License Options" button
- "Activate License" button
- "Remind Later" button

**Confirmation Dialogs:**
- Centered modals with neutral background overlay
- Icon matching action type (warning for delete, info for others)
- Clear title describing action
- Explanation message
- Primary action button (destructive actions colored red/orange)
- Cancel button (secondary)
- Optional checkbox "Don't show again"

### 10.5.10 Visual Feedback and Animations

**Selection States:**
- Unselected item: normal background
- Hover state: subtle background shade change
- Selected item: distinct background color with border or shadow
- Disabled item: reduced opacity, not clickable

**Button States:**
- Default: normal state
- Hover: slight shade change, cursor change to pointer
- Active/Pressed: depressed appearance
- Disabled: gray out with reduced opacity
- Loading: spinner or progress indicator

**Transition Animations:**
- Search results appearance: fade-in of new items
- Filter application: smooth fade/slide of list updates
- Panel toggle: slide-in/slide-out of details panel
- Dialog open/close: subtle scale or fade animation
- Tag pill appearance: scale-in animation

**Loading States:**
- Skeleton loaders while content fetches
- Spinner indicator for file preview loading
- Progress bar for batch operations (delete many items)

**Status Indicators:**
- Notification banner at top of window for status updates (update available, settings saved, paste successful)
- Toast notification at bottom right corner for quick actions
- Inline validation messages under form fields

### 10.5.11 Keyboard Navigation

**Navigation Keys:**
- Arrow up/down: navigate between history items
- Arrow left/right: expand/collapse filter sections or panel
- Tab: navigate between UI elements in logical order
- Shift+Tab: reverse navigation
- Enter: select/activate focused item or button
- Escape: close dialogs, close search, deselect items
- Spacebar: toggle checkboxes and switches

**Search Field Navigation:**
- Auto-focus when window opens
- Ctrl/Cmd+A: select all text in search field
- Ctrl/Cmd+L: clear search field
- Down Arrow: move focus to first result

**History List Navigation:**
- Page Up/Down: scroll by page
- Home/End: jump to first/last item
- Ctrl/Cmd+Click: add to multi-select

### 10.5.12 Responsive Design Considerations

**Window Resizing:**
- Minimum window size: 500x500 pixels (macOS), adjustable for other platforms
- Maximum usable window size: full screen
- Details panel collapsible to accommodate smaller windows
- Filter sidebar collapsible
- Search bar remains accessible at all sizes
- Font sizes scale appropriately for smaller displays

**Sidebar Behavior:**
- Sidebar hides on window sizes below 800 pixels wide (hide button to toggle)
- Filters accessible via menu on smaller screens
- Mobile-like bottom sheet for filters (if applicable)

**Panel Layout:**
- At 1200px+: three-column layout (history list | main content | details)
- At 800-1200px: two-column layout (history list | combined main+details or just one)
- Below 800px: single column (history list, tap item to see details in modal)

### 10.5.13 Color and Visual Hierarchy

**Color System:**
- Primary accent color: used for main actions, highlights, active states
- Secondary accent color: for alternative actions
- Success color: for positive confirmations (green)
- Warning color: for cautions (orange/yellow)
- Error color: for deletions and errors (red)
- Neutral colors: for background, borders, text hierarchy

**Text Hierarchy:**
- Heading (largest): window title, dialog title
- Subheading: section titles
- Body text (normal weight): primary content
- Secondary text (reduced weight/opacity): metadata, timestamps
- Monospace: code snippets, file paths, exact text values
- Code highlighting: syntax coloring for programming language code

**Visual Depth:**
- Background colors to show layering
- Shadows or borders to separate panels
- Elevation/depth metaphor for dialogs (elevated above main content)
- Outline around focused elements for accessibility

### 10.5.14 Empty States and Error States

**Empty History:**
- Large centered message: "Your clipboard is empty"
- Illustration or icon
- Explanatory text: "Start copying items and they'll appear here"
- "Learn Keyboard Shortcuts" link

**No Search Results:**
- Centered message: "No items found for 'search term'"
- Suggestions: "Try different keywords" or "Clear search filters"
- "Browse all items" link to reset

**Error State (Network/Permission):**
- Icon indicating error
- Clear error message
- Suggested action ("Grant permission", "Check connection", "Try again")
- Error details expandable (for debugging)

**No Favorites:**
- If viewing favorites filter with zero favorites
- Centered message: "No favorite items yet"
- Illustration
- "Add an item to favorites" button linking to search results

---

## 10.6 Interaction Patterns

### 10.6.1 Copy to Clipboard Flow
1. User selects item from history
2. Item appears in details panel with action buttons
3. User clicks "Copy to Clipboard" button or uses keyboard shortcut
4. Toast notification appears: "Copied to clipboard" (optional sound)
5. Item is placed back into system clipboard
6. Existing clipboard item moves to history position
7. Notification fades after 2-3 seconds

### 10.6.2 Paste to Active App Flow
1. User selects item from history (or uses ⌘1-9 shortcut)
2. User clicks "Paste to Active App" or double-clicks item
3. App verifies accessibility permissions
4. Item is pasted into the frontmost application
5. Configurable action after paste: enter key, tab key, or nothing
6. Pasted item remains selected in history (optional)
7. Search query auto-clears if enabled
8. Toast confirmation appears (optional)

### 10.6.3 Paste Next Item Flow
1. User invokes "Paste Next Item" keyboard shortcut (⌘↓ or platform equivalent)
2. App looks at current clipboard content
3. Finds next item in history after current item
4. Skips pinned/favorite items if configured
5. Pastes next item to active application
6. Auto-repeating on shortcut enables cycling through history

### 10.6.4 Tag Assignment Flow
1. User right-clicks item or uses Actions menu
2. "Add Tag" option selected or appears in details panel
3. Tag selector dropdown/popup appears
4. Shows existing tags with checkboxes
5. User can select existing tags or type new tag name
6. "Create New Tag" option visible in dropdown
7. New tag input field appears if creating new
8. Tag immediately appears on item as colored pill
9. Tag added to tag system for future use

### 10.6.5 Formatting Text Flow
1. User selects text item from history
2. Clicks "Format Text" button or uses menu
3. Format options appear as submenu or in panel:
   - Lowercase
   - UPPERCASE
   - Capitalize Words
   - etc.
4. User selects desired format
5. Preview of formatted text shows in details area
6. Options to:
   - Paste formatted text to active app
   - Save formatted text back to history
   - Cancel without saving

### 10.6.6 Split Multi-Line Text Flow
1. User selects multi-line text item
2. "Split Items" option appears in context menu or batch actions
3. Click "Split Items"
4. Dialog shows preview: "This text will be split into 5 items"
5. Separator confirmation (automatically detect by newline or custom)
6. Confirm button
7. Original item remains in history
8. New split items added to top of history
9. Notification confirms: "Text split into 5 items"

### 10.6.7 Merge Multiple Items Flow
1. User selects 2+ text items using checkboxes
2. "Merge Items" button appears in batch action toolbar
3. Click "Merge Items"
4. Dialog appears with separator options:
   - Newline
   - Space
   - Comma
   - Custom separator input field
5. Preview of merged result shown
6. Confirm button
7. Merged item created and added to history
8. Original items remain (or user option to delete them)
9. Confirmation toast: "3 items merged"

### 10.6.8 Ignore Application Flow
1. User opens Settings > Privacy tab
2. "Ignored Applications" section shown
3. Current ignored apps listed with remove buttons
4. "Add Application" button or input field
5. Options to:
   - Type app name
   - Browse from installed applications
   - Drag-and-drop app icon
6. Confirm selection
7. App added to ignore list immediately
8. Current session ignored apps remove from filter sidebar
9. New copied content from ignored app not captured

---

## 10.7 Information Architecture

### 10.7.1 Content Organization
**Primary Level:** History list (all items)
**Secondary Level:** Filter by content type (text, images, files, links, colors, emails)
**Secondary Level:** Filter by source app
**Secondary Level:** Filter by tags/favorites
**Tertiary Level:** Individual item with full details
**Tertiary Level:** Item actions and formatting options

### 10.7.2 Navigation Paths
- **Quick Access:** Menu bar icon → History window (fastest)
- **Keyboard:** Global shortcut → History window (fastest)
- **Search:** Menu bar → History window → Search field → Results
- **Browse:** Menu bar → History window → Filter/Sort → Item
- **Settings:** Menu bar option → Settings window or ⌘, from history window
- **Help:** In-app help links → External documentation

### 10.7.3 User Workflows
**Workflow 1: Find and Paste**
Menu bar click → See history → Click item → Click Paste → Item pasted

**Workflow 2: Quick Paste**
User presses ⌘1 (or ⌘2, ⌘3, etc.) → First 9 items paste directly

**Workflow 3: Search and Paste**
Menu bar click → Type in search → Results filter → Click item → Paste

**Workflow 4: Organize by Tags**
Right-click item → Add Tag → Select/create tag → Filter by tag → Find tagged items

**Workflow 5: Format and Paste**
Select item → Right-click → Format Text → Choose format → Paste formatted

---

## 10.8 State Management

### 10.8.1 Application States
- **Idle:** App running, monitoring clipboard, waiting for user interaction
- **Searching:** User has typed in search field, results updating
- **Filtering:** User has applied filters, showing subset of history
- **Editing:** User interacting with item details or settings
- **Loading:** Fetching link previews, checking for updates, etc.
- **Paused:** User paused clipboard monitoring
- **Trial Mode:** Limited features, showing trial countdown
- **Licensed:** Full features unlocked

### 10.8.2 Item States
- **Normal:** Default state, fully functional
- **Selected:** User has clicked or selected item
- **Hovered:** Mouse over item
- **Favorited:** Marked as favorite (visual indicator)
- **Tagged:** Has tags assigned (shown as pills)
- **Missing:** File/folder no longer exists (gray overlay)
- **Focused:** Item has keyboard focus (outline indicator)
- **Pasted:** Item recently pasted (optional highlight)

---

## 10.9 Visual Consistency

### 10.9.1 Component Library (Conceptual)
- Buttons: Primary (accent color), Secondary (subtle), Danger (red), Disabled state
- Input fields: Text input with placeholder, focus state, error state
- Checkboxes: Unchecked, checked, indeterminate (for multi-select)
- Toggle switches: Off, on, disabled states
- Dropdowns: Closed, open, selected option highlighted
- Modals: Overlay, title, content, action buttons
- Notifications: Success toast, error banner, warning toast, info notification
- Badges: Count indicators, status badges, tag pills
- Icons: Consistent icon set, scalable to different sizes
- Lists: Item rows with consistent spacing and alignment

### 10.9.2 Spacing and Layout
- Consistent padding within components (8px, 12px, 16px increments)
- Consistent margins between sections
- Aligned grid for list items
- Consistent button and icon sizing
- Proper whitespace to avoid cluttered appearance

---

## 11. Settings and Preferences

### 11.1 General Settings
- Automatic updates toggle
- Sound effects toggle
- App startup behavior
- Menu bar icon visibility
- Default clipboard history window location

### 11.2 History Settings
- Auto-clear history configuration (time-based)
- Behavior on double-click history item
- Behavior on command number shortcut (⌘1-9)
- Keep favorites when clearing history
- Keep tagged items when clearing history
- Clear search after paste option

### 11.3 Keyboard Shortcuts
- Customizable global keyboard shortcuts
- Shortcut validation and conflict detection
- Support for modifier key combinations (⌘, ⌥, ⌃, ⇧ on macOS; equivalents on other platforms)
- Reset to defaults option
- Individual shortcut reset

### 11.4 Privacy Settings
- Ignored applications management
- Accessibility permissions status
- VPN detection for license server access
- Privacy warnings when enabled

---

## 12. Licensing and Trial

### 12.1 License Management
- Trial period with feature limitations
- License key activation
- VPN detection when accessing license server
- Warning messages for VPN-blocked access
- Activate License button in dialogs
- License status indicator

### 12.2 License Features
- Pro features behind license wall
- License key management
- License expiration handling

---

## 13. Error Handling and Stability

### 13.1 Bug Fixes (Recent)
- Fixed UI freeze on macOS 26 when displaying history window
- Fixed unexpected window closure when selecting items
- Fixed crashes on Settings changes
- Fixed Details pane show/hide crashes
- Fixed keyboard shortcut change crashes
- Fixed empty history list click handling
- Fixed empty CSS color copy handling
- Fixed ⌘A search field handling
- Fixed broken image thumbnails from Safari
- Fixed YouTube link preview sticking
- Fixed YouTube video auto-play on copy
- Prevent black background in commands popup
- Prevent commands popup overflow

### 13.2 Recovery Mechanisms
- App recovery from Mac sleep state
- Window restoration on screen configuration changes
- Crash recovery and error dialogs
- Re-establish clipboard access after system events

---

## 14. Performance Considerations

### 14.1 Optimization
- Improved history deletion performance
- File preview caching optimization
- Disabled file preview auto-caching (content can change)
- Background update checking
- Memory-efficient clipboard history storage

### 14.2 Responsiveness
- Smooth UI freeze prevention
- Fast search response time
- Quick clipboard capture
- Efficient filtering and sorting

---

## 15. Cross-Platform Implementation Notes

### 15.1 macOS Specific
- NSPasteboard API for clipboard access
- ⌘ key for shortcuts
- Vibrancy effect UI
- Quick Look integration
- Menu bar integration
- Accessibility framework
- App Sandbox considerations

### 15.2 Windows Specific
- Win32 Clipboard API
- Alt key for accelerators
- Windows notification system
- UAC (User Account Control) for accessibility
- Windows Registry for settings storage
- Task bar integration
- Windows accessibility API

### 15.3 Linux Specific
- X11/Wayland clipboard protocols
- XClip/Wl-copy/Wl-paste for clipboard access
- GTK or Qt for UI framework
- XDG standards compliance
- Freedesktop.org specification support
- System tray integration
- Linux accessibility (ATK/AT-SPI)

---

## 16. Success Metrics

- Clipboard history retention and reliability across all platforms
- Search performance (<100ms for typical queries)
- Memory footprint optimization
- Battery impact minimization
- User retention rate for auto-updates
- License activation success rate
- Cross-platform feature parity >95%

---

## 17. Future Considerations

- Cloud synchronization across devices
- Team collaboration features
- Advanced filtering and search operators
- Custom actions and scripting
- Integration with third-party services
- Extended language support
- Platform-specific performance optimizations

---

**Document Version:** 1.0
**Last Updated:** October 2025
**Status:** Active Development