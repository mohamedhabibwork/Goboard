import { globalShortcut, BrowserWindow } from 'electron'
import { writeFileSync, readFileSync, existsSync } from 'fs'
import { join } from 'path'
import { app } from 'electron'

export interface Shortcut {
  id: string
  name: string
  description: string
  default: string
  current: string
  category: 'navigation' | 'clipboard' | 'organization' | 'advanced'
  handler?: () => void
  enabled: boolean
}

export interface ShortcutConfig {
  [key: string]: string
}

class ShortcutManager {
  private shortcuts: Map<string, Shortcut> = new Map()
  private registeredShortcuts: Set<string> = new Set()
  private configPath: string
  private mainWindow: BrowserWindow | null = null

  private defaultShortcuts: Shortcut[] = [
    // Navigation
    {
      id: 'toggleWindow',
      name: 'Toggle Window',
      description: 'Show/hide clipboard history window',
      default: 'CommandOrControl+Alt+V',
      current: 'CommandOrControl+Alt+V',
      category: 'navigation',
      enabled: true
    },
    {
      id: 'openSettings',
      name: 'Open Settings',
      description: 'Open settings window',
      default: 'CommandOrControl+,',
      current: 'CommandOrControl+,',
      category: 'navigation',
      enabled: true
    },

    // Clipboard
    {
      id: 'copyEntry',
      name: 'Copy Selected Entry',
      description: 'Copy selected clipboard entry to clipboard',
      default: 'CommandOrControl+C',
      current: 'CommandOrControl+C',
      category: 'clipboard',
      enabled: true
    },
    {
      id: 'pasteNext',
      name: 'Paste Next Item',
      description: 'Paste next item from history',
      default: 'CommandOrControl+Down',
      current: 'CommandOrControl+Down',
      category: 'clipboard',
      enabled: true
    },
    {
      id: 'pastePrevious',
      name: 'Paste Previous Item',
      description: 'Paste previous item from history',
      default: 'CommandOrControl+Up',
      current: 'CommandOrControl+Up',
      category: 'clipboard',
      enabled: true
    },
    {
      id: 'pasteToApp',
      name: 'Paste to Active App',
      description: 'Paste selected item to active application',
      default: 'CommandOrControl+Shift+V',
      current: 'CommandOrControl+Shift+V',
      category: 'clipboard',
      enabled: true
    },

    // Organization
    {
      id: 'addFavorite',
      name: 'Add to Favorites',
      description: 'Mark selected item as favorite',
      default: 'CommandOrControl+D',
      current: 'CommandOrControl+D',
      category: 'organization',
      enabled: true
    },
    {
      id: 'deleteEntry',
      name: 'Delete Entry',
      description: 'Delete selected entry',
      default: 'Delete',
      current: 'Delete',
      category: 'organization',
      enabled: true
    },
    {
      id: 'searchFocus',
      name: 'Focus Search',
      description: 'Focus on search field',
      default: 'CommandOrControl+F',
      current: 'CommandOrControl+F',
      category: 'organization',
      enabled: true
    },

    // Advanced
    {
      id: 'pauseResume',
      name: 'Pause/Resume Monitoring',
      description: 'Pause or resume clipboard monitoring',
      default: 'CommandOrControl+Alt+P',
      current: 'CommandOrControl+Alt+P',
      category: 'advanced',
      enabled: true
    },
    {
      id: 'formatText',
      name: 'Format Text',
      description: 'Open text formatting options',
      default: 'CommandOrControl+Shift+T',
      current: 'CommandOrControl+Shift+T',
      category: 'advanced',
      enabled: true
    },
    {
      id: 'mergeItems',
      name: 'Merge Selected Items',
      description: 'Merge multiple selected items',
      default: 'CommandOrControl+M',
      current: 'CommandOrControl+M',
      category: 'advanced',
      enabled: true
    },
    {
      id: 'splitItems',
      name: 'Split Text Item',
      description: 'Split multi-line text item',
      default: 'CommandOrControl+Shift+S',
      current: 'CommandOrControl+Shift+S',
      category: 'advanced',
      enabled: true
    }
  ]

  constructor() {
    const userDataPath = app.getPath('userData')
    this.configPath = join(userDataPath, 'goboard', 'shortcuts.json')
    this.loadConfig()
  }

  /**
   * Initialize shortcut manager and register all shortcuts
   */
  initialize(mainWindow: BrowserWindow, handlers: Record<string, () => void>): void {
    this.mainWindow = mainWindow
    
    // Initialize default shortcuts
    this.defaultShortcuts.forEach(shortcut => {
      this.shortcuts.set(shortcut.id, { ...shortcut })
    })

    // Load persisted config
    this.loadConfig()

    // Assign handlers and register
    Object.entries(handlers).forEach(([id, handler]) => {
      const shortcut = this.shortcuts.get(id)
      if (shortcut) {
        shortcut.handler = handler
        if (shortcut.enabled) {
          this.registerShortcut(id)
        }
      }
    })

    console.log('Shortcut Manager initialized with', this.registeredShortcuts.size, 'shortcuts')
  }

  /**
   * Register a single shortcut globally
   */
  registerShortcut(id: string): boolean {
    const shortcut = this.shortcuts.get(id)
    if (!shortcut) {
      console.error(`Shortcut not found: ${id}`)
      return false
    }

    if (!shortcut.enabled || !shortcut.handler) {
      return false
    }

    try {
      // Check for conflicts
      if (this.hasConflict(shortcut.current, id)) {
        console.warn(`Conflict detected for shortcut: ${shortcut.current}`)
        return false
      }

      const registered = globalShortcut.register(shortcut.current, shortcut.handler)
      if (registered) {
        this.registeredShortcuts.add(id)
        console.log(`✓ Shortcut registered: ${id} -> ${shortcut.current}`)
      } else {
        console.error(`Failed to register shortcut: ${id}`)
      }
      return registered
    } catch (error) {
      console.error(`Error registering shortcut ${id}:`, error)
      return false
    }
  }

  /**
   * Unregister a shortcut
   */
  unregisterShortcut(id: string): boolean {
    const shortcut = this.shortcuts.get(id)
    if (!shortcut) return false

    try {
      globalShortcut.unregister(shortcut.current)
      this.registeredShortcuts.delete(id)
      console.log(`✓ Shortcut unregistered: ${id}`)
      return true
    } catch (error) {
      console.error(`Error unregistering shortcut ${id}:`, error)
      return false
    }
  }

  /**
   * Update a shortcut binding
   */
  updateShortcut(id: string, newBinding: string): boolean {
    const shortcut = this.shortcuts.get(id)
    if (!shortcut) return false

    // Validate the new binding
    if (!this.isValidBinding(newBinding)) {
      console.error(`Invalid binding format: ${newBinding}`)
      return false
    }

    // Check for conflicts with other shortcuts
    if (this.hasConflict(newBinding, id)) {
      console.error(`Shortcut conflict: ${newBinding} already in use`)
      return false
    }

    // Unregister old shortcut
    if (this.registeredShortcuts.has(id)) {
      this.unregisterShortcut(id)
    }

    // Update the binding
    shortcut.current = newBinding

    // Re-register with new binding
    if (shortcut.enabled) {
      this.registerShortcut(id)
    }

    // Persist changes
    this.saveConfig()

    return true
  }

  /**
   * Check if a binding conflicts with existing shortcuts
   */
  hasConflict(binding: string, excludeId?: string): boolean {
    for (const [id, shortcut] of this.shortcuts) {
      if (excludeId && id === excludeId) continue
      if (shortcut.current === binding && shortcut.enabled) {
        return true
      }
    }
    return false
  }

  /**
   * Validate if a binding format is valid
   */
  isValidBinding(binding: string): boolean {
    // Basic validation - should contain at least one modifier or key
    const validModifiers = ['CommandOrControl', 'Command', 'Control', 'Alt', 'Shift']
    const parts = binding.split('+').map(p => p.trim())
    
    if (parts.length === 0) return false
    
    // Check if at least one part is valid
    return parts.some(part => 
      validModifiers.some(mod => part === mod) || 
      part.length === 1 || // Single character key
      ['F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'].includes(part) ||
      ['Up', 'Down', 'Left', 'Right', 'Enter', 'Escape', 'Delete', 'Backspace', 'Tab', 'Space'].includes(part)
    )
  }

  /**
   * Reset a shortcut to its default binding
   */
  resetShortcut(id: string): boolean {
    const shortcut = this.shortcuts.get(id)
    if (!shortcut) return false

    const defaultShortcut = this.defaultShortcuts.find(s => s.id === id)
    if (!defaultShortcut) return false

    return this.updateShortcut(id, defaultShortcut.default)
  }

  /**
   * Reset all shortcuts to defaults
   */
  resetAllShortcuts(): boolean {
    try {
      for (const [id] of this.shortcuts) {
        this.resetShortcut(id)
      }
      this.saveConfig()
      return true
    } catch (error) {
      console.error('Error resetting shortcuts:', error)
      return false
    }
  }

  /**
   * Enable/disable a shortcut
   */
  setShortcutEnabled(id: string, enabled: boolean): boolean {
    const shortcut = this.shortcuts.get(id)
    if (!shortcut) return false

    shortcut.enabled = enabled

    if (enabled) {
      this.registerShortcut(id)
    } else {
      this.unregisterShortcut(id)
    }

    this.saveConfig()
    return true
  }

  /**
   * Get all shortcuts
   */
  getAllShortcuts(): Shortcut[] {
    return Array.from(this.shortcuts.values())
  }

  /**
   * Get shortcuts by category
   */
  getShortcutsByCategory(category: string): Shortcut[] {
    return this.getAllShortcuts().filter(s => s.category === category)
  }

  /**
   * Get a specific shortcut
   */
  getShortcut(id: string): Shortcut | null {
    return this.shortcuts.get(id) || null
  }

  /**
   * Find conflicts for all shortcuts
   */
  findConflicts(): { [key: string]: string[] } {
    const conflicts: { [key: string]: string[] } = {}

    for (const [id, shortcut] of this.shortcuts) {
      const conflictingIds = Array.from(this.shortcuts.entries())
        .filter(([otherId, other]) => 
          otherId !== id && 
          other.current === shortcut.current && 
          other.enabled &&
          shortcut.enabled
        )
        .map(([otherId]) => otherId)

      if (conflictingIds.length > 0) {
        conflicts[id] = conflictingIds
      }
    }

    return conflicts
  }

  /**
   * Load shortcuts configuration from disk
   */
  private loadConfig(): void {
    try {
      if (existsSync(this.configPath)) {
        const data = readFileSync(this.configPath, 'utf-8')
        const config: ShortcutConfig = JSON.parse(data)

        // Apply saved config to shortcuts
        for (const [id, binding] of Object.entries(config)) {
          const shortcut = this.shortcuts.get(id)
          if (shortcut) {
            shortcut.current = binding
          }
        }
        console.log('✓ Shortcuts config loaded from', this.configPath)
      }
    } catch (error) {
      console.error('Error loading shortcuts config:', error)
    }
  }

  /**
   * Save shortcuts configuration to disk
   */
  private saveConfig(): void {
    try {
      const config: ShortcutConfig = {}
      for (const [id, shortcut] of this.shortcuts) {
        config[id] = shortcut.current
      }
      writeFileSync(this.configPath, JSON.stringify(config, null, 2))
      console.log('✓ Shortcuts config saved to', this.configPath)
    } catch (error) {
      console.error('Error saving shortcuts config:', error)
    }
  }

  /**
   * Unregister all shortcuts (cleanup)
   */
  unregisterAll(): void {
    globalShortcut.unregisterAll()
    this.registeredShortcuts.clear()
    console.log('✓ All shortcuts unregistered')
  }

  /**
   * Get manager statistics
   */
  getStats(): { registered: number; total: number; conflicts: number } {
    return {
      registered: this.registeredShortcuts.size,
      total: this.shortcuts.size,
      conflicts: Object.keys(this.findConflicts()).length
    }
  }
}

export const shortcutManager = new ShortcutManager()
