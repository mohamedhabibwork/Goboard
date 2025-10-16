import { clipboard } from 'electron'
import { createHash } from 'crypto'
import { dbManager, ClipboardEntry } from './database'
import { getActiveWindow, matchAppPattern } from './appDiscovery'

export interface ClipboardMonitorConfig {
  enabled: boolean
  interval: number
  ignoreDuplicates: boolean
  minContentSize: number
  filterMode: 'blacklist' | 'whitelist' | 'smart'
  excludeApps: string[]
  includeApps: string[]
  useRegexPatterns: boolean
}

class ClipboardMonitor {
  private intervalId: NodeJS.Timeout | null = null
  private lastHash: string = ''
  private config: ClipboardMonitorConfig = {
    enabled: true,
    interval: 500,
    ignoreDuplicates: true,
    minContentSize: 1,
    filterMode: 'blacklist',
    excludeApps: [],
    includeApps: [],
    useRegexPatterns: false
  }

  start(onNewEntry?: (entry: ClipboardEntry) => void): void {
    if (this.intervalId) {
      console.log('Clipboard monitor already running')
      return
    }

    console.log('Starting clipboard monitor...')
    this.intervalId = setInterval(() => {
      this.checkClipboard(onNewEntry)
    }, this.config.interval)
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
      console.log('Clipboard monitor stopped')
    }
  }

  setConfig(config: Partial<ClipboardMonitorConfig>): void {
    this.config = { ...this.config, ...config }
    
    // Restart monitor with new interval if running
    if (this.intervalId && config.interval) {
      this.stop()
      this.start()
    }
  }

  private async checkClipboard(onNewEntry?: (entry: ClipboardEntry) => void): Promise<void> {
    if (!this.config.enabled) return

    try {
      // Get clipboard content
      const formats = clipboard.availableFormats()
      
      let content = ''
      let contentType = 'text'
      let isImage = false

      // Check for image first
      if (formats.includes('image/png') || formats.includes('image/jpeg')) {
        const image = clipboard.readImage()
        if (!image.isEmpty()) {
          content = image.toDataURL()
          contentType = 'image'
          isImage = true
        }
      }

      // Fall back to text
      if (!isImage) {
        content = clipboard.readText()
        if (!content || content.length < this.config.minContentSize) {
          return
        }
        
        // Detect content type
        contentType = this.detectContentType(content)
      }

      // Generate hash for duplicate detection
      const contentHash = this.generateHash(content)

      // Skip if duplicate and duplicates are ignored
      if (this.config.ignoreDuplicates && contentHash === this.lastHash) {
        return
      }

      this.lastHash = contentHash

      // Get active window info using native discovery
      const windowInfo = await this.getActiveWindowInfo()
      const { appName: sourceApp, windowTitle } = windowInfo

      // Check if app should be filtered
      if (!this.shouldCaptureFromApp(sourceApp)) {
        return
      }

      const appIcon = this.getIconForApp(sourceApp)

      // Create entry
      const entry: Omit<ClipboardEntry, 'id'> = {
        content,
        contentType: contentType as 'text' | 'image' | 'email' | 'color' | 'file' | 'html' | 'link' | 'rtf',
        contentHash,
        sourceApp,
        windowTitle,
        timestamp: Date.now(),
        isFavorite: 0,
        size: Buffer.byteLength(content, 'utf8'),
        appIcon,
        copyCount: 1
      }

      // Save to database
      const savedEntry = dbManager.addEntry(entry)

      if (savedEntry && onNewEntry) {
        onNewEntry(savedEntry)
      }
    } catch (error) {
      console.error('Error checking clipboard:', error)
    }
  }

  private detectContentType(content: string): 'text' | 'url' | 'email' | 'color' | 'file' | 'html' | 'json' | 'code' | 'markdown' {
    // URL detection
    const urlRegex = /^https?:\/\/.+/i
    if (urlRegex.test(content.trim())) {
      return 'url'
    }

    // Email detection
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (emailRegex.test(content.trim())) {
      return 'email'
    }

    // JSON detection - must be valid JSON object or array
    if ((content.trim().startsWith('{') && content.trim().endsWith('}')) ||
        (content.trim().startsWith('[') && content.trim().endsWith(']'))) {
      try {
        JSON.parse(content)
        // Additional check: must have some structure (not just empty {} or [])
        if (content.trim().length > 2) {
          return 'json'
        }
      } catch {
        // Not valid JSON
      }
    }

    // HTML detection
    if (content.trim().startsWith('<') && content.trim().endsWith('>')) {
      if (content.includes('<!DOCTYPE') || content.includes('<html')) {
        return 'html'
      }
    }

    // Code detection (simplified)
    const codePatterns = [
      /^(function|const|let|var|class|import|export)\s+/m,
      /^(def|class|import|from)\s+/m,
      /^(public|private|protected|static)\s+(class|interface|void|int|string)/m,
      /^\s*{[\s\S]*}\s*$/,
      /SELECT\s+.*\s+FROM/i,
      /^<\?php/
    ]

    for (const pattern of codePatterns) {
      if (pattern.test(content)) {
        return 'code'
      }
    }

    // Markdown detection
    if (content.includes('# ') || content.includes('## ') || content.includes('```')) {
      return 'markdown'
    }

    // Default to text
    return 'text'
  }

  private generateHash(content: string): string {
    return createHash('md5').update(content).digest('hex')
  }

  private shouldCaptureFromApp(sourceApp: string): boolean {
    const { filterMode, excludeApps, includeApps, useRegexPatterns } = this.config
    
    // If no filtering configured, capture from all apps
    if (!filterMode || (excludeApps.length === 0 && includeApps.length === 0)) {
      return true
    }
    
    const matchesPattern = (app: string, pattern: string): boolean => {
      if (useRegexPatterns) {
        return matchAppPattern(app, pattern)
      }
      return app.toLowerCase() === pattern.toLowerCase()
    }
    
    switch (filterMode) {
      case 'blacklist':
        // Capture from all apps except excluded ones
        return !excludeApps.some(pattern => matchesPattern(sourceApp, pattern))
      
      case 'whitelist':
        // Only capture from included apps
        return includeApps.some(pattern => matchesPattern(sourceApp, pattern))
      
      case 'smart':
        // Capture from all apps, but prioritize included ones
        return !excludeApps.some(pattern => matchesPattern(sourceApp, pattern))
      
      default:
        return true
    }
  }

  private async getActiveWindowInfo(): Promise<{ appName: string; windowTitle: string }> {
    try {
      return await getActiveWindow()
    } catch (error) {
      console.error('Error getting active window:', error)
      return {
        appName: 'Unknown',
        windowTitle: 'Unknown Window'
      }
    }
  }

  private getIconForApp(appName: string): string {
    const iconMap: Record<string, string> = {
      'code': '💻', 'vscode': '💻',
      'chrome': '🌐', 'firefox': '🦊', 'edge': '🌊', 'msedge': '🌊', 'safari': '🧭',
      'notepad': '📝', 'notepad++': '📝',
      'terminal': '⌨️', 'wt': '⌨️', 'cmd': '⌨️', 'powershell': '⚡',
      'slack': '💬', 'discord': '🎮', 'teams': '📞', 'zoom': '📹',
      'figma': '🎨', 'photoshop': '🎨', 'illustrator': '🎨',
      'excel': '📊', 'word': '📄', 'outlook': '📧',
      'spotify': '🎵', 'vlc': '🎬'
    }
    
    const lowerName = appName.toLowerCase()
    for (const [key, icon] of Object.entries(iconMap)) {
      if (lowerName.includes(key)) return icon
    }
    return '📋'
  }

  getConfig(): ClipboardMonitorConfig {
    return { ...this.config }
  }

  isRunning(): boolean {
    return this.intervalId !== null
  }
}

export const clipboardMonitor = new ClipboardMonitor()
