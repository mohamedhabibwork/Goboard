import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync, unlinkSync, copyFileSync } from 'fs'

export interface ClipboardEntry {
  id?: number
  content: string
  contentType: 'text' | 'image' | 'file' | 'link' | 'url' | 'color' | 'email' | 'rtf' | 'html' | 'json' | 'code' | 'markdown'
  contentHash: string
  sourceApp: string
  windowTitle: string
  timestamp: number
  isFavorite: number
  size: number
  appIcon?: string
  copyCount: number
  customTitle?: string
  notes?: string
  metadata?: Record<string, unknown>
}

export interface Tag {
  id?: number
  name: string
  color?: string
}

export interface EntryTag {
  entryId: number
  tagId: number
}

export interface LinkMetadata {
  url: string
  title?: string
  description?: string
  image?: string
  domain?: string
  favicon?: string
}

export interface ColorData {
  hex: string
  rgb?: string
  hsl?: string
  name?: string
}

class DatabaseManager {
  private db: Database.Database | null = null
  private dbPath: string

  constructor() {
    const userDataPath = app.getPath('userData')
    const dbDir = join(userDataPath, 'goboard')
    
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true })
    }
    
    this.dbPath = join(dbDir, 'clipboard.db')
  }

  async initialize(): Promise<boolean> {
    try {
      this.db = new Database(this.dbPath)
      this.db.pragma('journal_mode = WAL')
      this.createTables()
      console.log('Database initialized at:', this.dbPath)
      
      setTimeout(() => {
        this.rebuildSearchIndex()
      }, 1000)
      
      return true
    } catch (error) {
      console.error('Database initialization failed:', error)
      return false
    }
  }
  
  async recreateDatabase(): Promise<boolean> {
    try {
      // Close existing connection
      if (this.db) {
        this.db.close()
        this.db = null
      }
      
      // Create backup of old database before deleting
      if (existsSync(this.dbPath)) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
        const backupPath = this.dbPath.replace('.db', `_backup_${timestamp}.db`)
        
        try {
          copyFileSync(this.dbPath, backupPath)
          console.log('Database backup created at:', backupPath)
        } catch (backupError) {
          console.error('Failed to create backup, proceeding anyway:', backupError)
        }
        
        // Delete the original database file
        unlinkSync(this.dbPath)
        console.log('Old database file deleted')
      }
      
      // Reinitialize with fresh database
      return await this.initialize()
    } catch (error) {
      console.error('Failed to recreate database:', error)
      return false
    }
  }

  private createTables(): void {
    if (!this.db) return

    // Main clipboard_entries table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS clipboard_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        content_type TEXT NOT NULL DEFAULT 'text',
        content_hash TEXT NOT NULL UNIQUE,
        source_app TEXT NOT NULL,
        window_title TEXT,
        timestamp INTEGER NOT NULL,
        is_favorite INTEGER DEFAULT 0,
        size INTEGER NOT NULL,
        app_icon TEXT,
        copy_count INTEGER DEFAULT 1,
        custom_title TEXT,
        notes TEXT,
        metadata TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now')),
        last_updated INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `)

    // Tags table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        color TEXT DEFAULT '#3b82f6',
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `)

    // Entry-Tag junction table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS entry_tags (
        entry_id INTEGER NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (entry_id, tag_id),
        FOREIGN KEY (entry_id) REFERENCES clipboard_entries(id) ON DELETE CASCADE,
        FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
      )
    `)

    // Link metadata cache
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS link_metadata (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL UNIQUE,
        title TEXT,
        description TEXT,
        image TEXT,
        domain TEXT,
        favicon TEXT,
        fetched_at INTEGER,
        expires_at INTEGER
      )
    `)

    // Create indexes
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON clipboard_entries(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_content_type ON clipboard_entries(content_type);
      CREATE INDEX IF NOT EXISTS idx_is_favorite ON clipboard_entries(is_favorite);
      CREATE INDEX IF NOT EXISTS idx_content_hash ON clipboard_entries(content_hash);
      CREATE INDEX IF NOT EXISTS idx_source_app ON clipboard_entries(source_app);
      CREATE INDEX IF NOT EXISTS idx_created_at ON clipboard_entries(created_at DESC);
    `)

    // Full-text search index
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS clipboard_search USING fts5(
        content, 
        content_type,
        source_app, 
        window_title,
        custom_title,
        notes,
        content='clipboard_entries',
        content_rowid='id'
      )
    `)

    // FTS triggers
    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS clipboard_entries_ai AFTER INSERT ON clipboard_entries BEGIN
        INSERT INTO clipboard_search(rowid, content, content_type, source_app, window_title, custom_title, notes)
        VALUES (new.id, new.content, new.content_type, new.source_app, new.window_title, new.custom_title, new.notes);
      END;

      CREATE TRIGGER IF NOT EXISTS clipboard_entries_ad AFTER DELETE ON clipboard_entries BEGIN
        DELETE FROM clipboard_search WHERE rowid = old.id;
      END;

      CREATE TRIGGER IF NOT EXISTS clipboard_entries_au AFTER UPDATE ON clipboard_entries BEGIN
        UPDATE clipboard_search 
        SET content = new.content,
            content_type = new.content_type,
            source_app = new.source_app, 
            window_title = new.window_title,
            custom_title = new.custom_title,
            notes = new.notes
        WHERE rowid = new.id;
      END;
    `)
  }

  addEntry(entry: Omit<ClipboardEntry, 'id'>): ClipboardEntry | null {
    if (!this.db) return null

    try {
      const existing = this.db.prepare(
        'SELECT * FROM clipboard_entries WHERE content_hash = ?'
      ).get(entry.contentHash) as ClipboardEntry | undefined

      if (existing) {
        const stmt = this.db.prepare(`
          UPDATE clipboard_entries 
          SET copy_count = copy_count + 1, 
              timestamp = ?,
              last_updated = strftime('%s', 'now')
          WHERE content_hash = ?
        `)
        stmt.run(entry.timestamp, entry.contentHash)
        
        return {
          ...existing,
          copyCount: existing.copyCount + 1,
          timestamp: entry.timestamp
        }
      }

      const stmt = this.db.prepare(`
        INSERT INTO clipboard_entries 
        (content, content_type, content_hash, source_app, window_title, timestamp, is_favorite, size, app_icon, copy_count, custom_title, metadata)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)

      const result = stmt.run(
        entry.content,
        entry.contentType,
        entry.contentHash,
        entry.sourceApp,
        entry.windowTitle,
        entry.timestamp,
        entry.isFavorite,
        entry.size,
        entry.appIcon || '',
        entry.copyCount,
        entry.customTitle || null,
        entry.metadata ? JSON.stringify(entry.metadata) : null
      )

      return {
        id: result.lastInsertRowid as number,
        ...entry
      }
    } catch (error) {
      console.error('Error adding clipboard entry:', error)
      return null
    }
  }

  getEntries(limit = 50, offset = 0): ClipboardEntry[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_entries 
      ORDER BY timestamp DESC 
      LIMIT ? OFFSET ?
    `)

    return stmt.all(limit, offset) as ClipboardEntry[]
  }

  searchEntries(query: string, limit = 50): ClipboardEntry[] {
    if (!this.db || !query) return []

    try {
      const sanitizedQuery = query.replace(/[^\w\s]/g, ' ').trim()
      if (!sanitizedQuery) return []
      
      const ftsQuery = sanitizedQuery.split(/\s+/).map(term => `${term}*`).join(' OR ')
      
      const stmt = this.db.prepare(`
        SELECT ce.* FROM clipboard_entries ce
        INNER JOIN clipboard_search cs ON ce.id = cs.rowid
        WHERE clipboard_search MATCH ?
        ORDER BY ce.timestamp DESC
        LIMIT ?
      `)

      return stmt.all(ftsQuery, limit) as ClipboardEntry[]
    } catch (error) {
      console.error('Search error:', error)
      return this.fallbackSearch(query, limit)
    }
  }

  private fallbackSearch(query: string, limit: number): ClipboardEntry[] {
    if (!this.db) return []
    
    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_entries
      WHERE content LIKE ? 
         OR content_type LIKE ?
         OR source_app LIKE ?
         OR window_title LIKE ?
         OR custom_title LIKE ?
         OR notes LIKE ?
      ORDER BY timestamp DESC
      LIMIT ?
    `)
    
    const searchPattern = `%${query}%`
    return stmt.all(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, limit) as ClipboardEntry[]
  }

  rebuildSearchIndex(): boolean {
    if (!this.db) return false

    try {
      this.db.exec('DELETE FROM clipboard_search')
      
      const stmt = this.db.prepare(`
        INSERT INTO clipboard_search(rowid, content, content_type, source_app, window_title, custom_title, notes)
        SELECT id, content, content_type, source_app, window_title, custom_title, notes
        FROM clipboard_entries
      `)
      
      stmt.run()
      console.log('Search index rebuilt successfully')
      return true
    } catch (error) {
      console.error('Error rebuilding search index:', error)
      return false
    }
  }

  getEntriesByType(contentType: string, limit = 50): ClipboardEntry[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_entries 
      WHERE content_type = ?
      ORDER BY timestamp DESC 
      LIMIT ?
    `)

    return stmt.all(contentType, limit) as ClipboardEntry[]
  }

  getEntriesByTag(tagId: number, limit = 50): ClipboardEntry[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT DISTINCT ce.* FROM clipboard_entries ce
      INNER JOIN entry_tags et ON ce.id = et.entry_id
      WHERE et.tag_id = ?
      ORDER BY ce.timestamp DESC
      LIMIT ?
    `)

    return stmt.all(tagId, limit) as ClipboardEntry[]
  }

  getFavorites(): ClipboardEntry[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT * FROM clipboard_entries 
      WHERE is_favorite = 1
      ORDER BY timestamp DESC
    `)

    return stmt.all() as ClipboardEntry[]
  }

  toggleFavorite(id: number): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        UPDATE clipboard_entries 
        SET is_favorite = 1 - is_favorite,
            last_updated = strftime('%s', 'now')
        WHERE id = ?
      `)
      stmt.run(id)
      return true
    } catch (error) {
      console.error('Error toggling favorite:', error)
      return false
    }
  }

  updateCustomTitle(id: number, customTitle: string): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        UPDATE clipboard_entries 
        SET custom_title = ?,
            last_updated = strftime('%s', 'now')
        WHERE id = ?
      `)
      stmt.run(customTitle || null, id)
      return true
    } catch (error) {
      console.error('Error updating custom title:', error)
      return false
    }
  }

  updateNotes(id: number, notes: string): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        UPDATE clipboard_entries 
        SET notes = ?,
            last_updated = strftime('%s', 'now')
        WHERE id = ?
      `)
      stmt.run(notes, id)
      return true
    } catch (error) {
      console.error('Error updating notes:', error)
      return false
    }
  }

  updateMetadata(id: number, metadata: Record<string, unknown>): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        UPDATE clipboard_entries 
        SET metadata = ?,
            last_updated = strftime('%s', 'now')
        WHERE id = ?
      `)
      stmt.run(JSON.stringify(metadata), id)
      return true
    } catch (error) {
      console.error('Error updating metadata:', error)
      return false
    }
  }

  // Tag management
  createTag(name: string, color = '#3b82f6'): Tag | null {
    if (!this.db) return null

    try {
      const stmt = this.db.prepare(`
        INSERT INTO tags (name, color)
        VALUES (?, ?)
      `)
      const result = stmt.run(name, color)
      return { id: result.lastInsertRowid as number, name, color }
    } catch (error) {
      console.error('Error creating tag:', error)
      return null
    }
  }

  getTags(): Tag[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT * FROM tags
      ORDER BY name ASC
    `)

    return stmt.all() as Tag[]
  }

  addTagToEntry(entryId: number, tagId: number): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        INSERT OR IGNORE INTO entry_tags (entry_id, tag_id)
        VALUES (?, ?)
      `)
      stmt.run(entryId, tagId)
      return true
    } catch (error) {
      console.error('Error adding tag to entry:', error)
      return false
    }
  }

  removeTagFromEntry(entryId: number, tagId: number): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        DELETE FROM entry_tags
        WHERE entry_id = ? AND tag_id = ?
      `)
      stmt.run(entryId, tagId)
      return true
    } catch (error) {
      console.error('Error removing tag from entry:', error)
      return false
    }
  }

  getEntryTags(entryId: number): Tag[] {
    if (!this.db) return []

    const stmt = this.db.prepare(`
      SELECT t.* FROM tags t
      INNER JOIN entry_tags et ON t.id = et.tag_id
      WHERE et.entry_id = ?
      ORDER BY t.name ASC
    `)

    return stmt.all(entryId) as Tag[]
  }

  // Link metadata caching
  getLinkMetadata(url: string): LinkMetadata | null {
    if (!this.db) return null

    const stmt = this.db.prepare(`
      SELECT * FROM link_metadata
      WHERE url = ? AND (expires_at IS NULL OR expires_at > strftime('%s', 'now'))
    `)

    const result = stmt.get(url) as Record<string, unknown> | undefined
    return result ? (result as unknown as LinkMetadata) : null
  }

  cacheLinkMetadata(metadata: LinkMetadata, expiresInHours = 168): boolean {
    if (!this.db) return false

    try {
      const expiresAt = Math.floor(Date.now() / 1000) + (expiresInHours * 3600)
      const stmt = this.db.prepare(`
        INSERT OR REPLACE INTO link_metadata 
        (url, title, description, image, domain, favicon, fetched_at, expires_at)
        VALUES (?, ?, ?, ?, ?, ?, strftime('%s', 'now'), ?)
      `)
      
      stmt.run(
        metadata.url,
        metadata.title || null,
        metadata.description || null,
        metadata.image || null,
        metadata.domain || null,
        metadata.favicon || null,
        expiresAt
      )
      return true
    } catch (error) {
      console.error('Error caching link metadata:', error)
      return false
    }
  }

  deleteEntry(id: number): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare('DELETE FROM clipboard_entries WHERE id = ?')
      stmt.run(id)
      return true
    } catch (error) {
      console.error('Error deleting entry:', error)
      return false
    }
  }

  deleteEntries(ids: number[]): number {
    if (!this.db || ids.length === 0) return 0

    try {
      const placeholders = ids.map(() => '?').join(',')
      const stmt = this.db.prepare(`DELETE FROM clipboard_entries WHERE id IN (${placeholders})`)
      const result = stmt.run(...ids)
      return result.changes
    } catch (error) {
      console.error('Error deleting entries:', error)
      return 0
    }
  }

  clearOldEntries(daysOld: number, preserveFavorites = true): number {
    if (!this.db) return 0

    const cutoffTimestamp = Date.now() - (daysOld * 24 * 60 * 60 * 1000)
    
    try {
      let stmt
      if (preserveFavorites) {
        stmt = this.db.prepare(`
          DELETE FROM clipboard_entries 
          WHERE timestamp < ? AND is_favorite = 0
        `)
        return (stmt.run(cutoffTimestamp) as { changes: number }).changes
      } else {
        stmt = this.db.prepare(`
          DELETE FROM clipboard_entries 
          WHERE timestamp < ?
        `)
        return (stmt.run(cutoffTimestamp) as { changes: number }).changes
      }
    } catch (error) {
      console.error('Error clearing old entries:', error)
      return 0
    }
  }

  getStats(): {
    totalEntries: number
    totalSize: number
    uniqueApps: number
    favoriteCount: number
  } {
    if (!this.db) return { totalEntries: 0, totalSize: 0, uniqueApps: 0, favoriteCount: 0 }

    const countStmt = this.db.prepare('SELECT COUNT(*) as count FROM clipboard_entries')
    const countResult = countStmt.get() as { count: number }

    const sizeStmt = this.db.prepare('SELECT SUM(size) as total FROM clipboard_entries')
    const sizeResult = sizeStmt.get() as { total: number | null }

    const appsStmt = this.db.prepare('SELECT COUNT(DISTINCT source_app) as count FROM clipboard_entries')
    const appsResult = appsStmt.get() as { count: number }

    const favStmt = this.db.prepare('SELECT COUNT(*) as count FROM clipboard_entries WHERE is_favorite = 1')
    const favResult = favStmt.get() as { count: number }

    return {
      totalEntries: countResult.count,
      totalSize: sizeResult.total || 0,
      uniqueApps: appsResult.count,
      favoriteCount: favResult.count
    }
  }

  close(): void {
    if (this.db) {
      this.db.close()
      this.db = null
    }
  }
}

export const dbManager = new DatabaseManager()
