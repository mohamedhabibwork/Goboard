import Database from 'better-sqlite3'
import { app } from 'electron'
import { join } from 'path'
import { existsSync, mkdirSync } from 'fs'

export interface ClipboardEntry {
  id?: number
  content: string
  contentType: string
  contentHash: string
  sourceApp: string
  windowTitle: string
  timestamp: number
  isFavorite: number
  size: number
  appIcon?: string
  copyCount: number
  notes?: string
}

class DatabaseManager {
  private db: Database.Database | null = null
  private dbPath: string

  constructor() {
    const userDataPath = app.getPath('userData')
    const dbDir = join(userDataPath, 'goboard')
    
    // Ensure directory exists
    if (!existsSync(dbDir)) {
      mkdirSync(dbDir, { recursive: true })
    }
    
    this.dbPath = join(dbDir, 'clipboard.db')
  }

  initialize(): void {
    this.db = new Database(this.dbPath)
    this.createTables()
    console.log('Database initialized at:', this.dbPath)
    
    // Rebuild search index on startup to ensure consistency
    setTimeout(() => {
      this.rebuildSearchIndex()
    }, 1000)
  }

  private createTables(): void {
    if (!this.db) return

    // Create clipboard_entries table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS clipboard_entries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        content_type TEXT NOT NULL,
        content_hash TEXT NOT NULL UNIQUE,
        source_app TEXT NOT NULL,
        window_title TEXT,
        timestamp INTEGER NOT NULL,
        is_favorite INTEGER DEFAULT 0,
        size INTEGER NOT NULL,
        app_icon TEXT,
        copy_count INTEGER DEFAULT 1,
        notes TEXT,
        created_at INTEGER DEFAULT (strftime('%s', 'now'))
      )
    `)
    
    // Add notes column if it doesn't exist (migration for existing databases)
    try {
      this.db.exec(`ALTER TABLE clipboard_entries ADD COLUMN notes TEXT`)
    } catch (e) {
      // Column already exists, ignore error
    }

    // Create indexes for better performance
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_timestamp ON clipboard_entries(timestamp DESC);
      CREATE INDEX IF NOT EXISTS idx_content_type ON clipboard_entries(content_type);
      CREATE INDEX IF NOT EXISTS idx_is_favorite ON clipboard_entries(is_favorite);
      CREATE INDEX IF NOT EXISTS idx_content_hash ON clipboard_entries(content_hash);
    `)

    // Create full-text search index with enhanced fields
    this.db.exec(`
      CREATE VIRTUAL TABLE IF NOT EXISTS clipboard_search USING fts5(
        content, 
        content_type,
        source_app, 
        window_title,
        notes,
        content='clipboard_entries',
        content_rowid='id'
      );
    `)

    // Create triggers to keep FTS index in sync
    this.db.exec(`
      CREATE TRIGGER IF NOT EXISTS clipboard_entries_ai AFTER INSERT ON clipboard_entries BEGIN
        INSERT INTO clipboard_search(rowid, content, content_type, source_app, window_title, notes)
        VALUES (new.id, new.content, new.content_type, new.source_app, new.window_title, new.notes);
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
            notes = new.notes
        WHERE rowid = new.id;
      END;
    `)
  }

  addEntry(entry: Omit<ClipboardEntry, 'id'>): ClipboardEntry | null {
    if (!this.db) return null

    try {
      // Check if entry with same hash exists
      const existing = this.db.prepare(
        'SELECT * FROM clipboard_entries WHERE content_hash = ?'
      ).get(entry.contentHash) as ClipboardEntry | undefined

      if (existing) {
        // Update copy count and timestamp
        const stmt = this.db.prepare(`
          UPDATE clipboard_entries 
          SET copy_count = copy_count + 1, 
              timestamp = ?
          WHERE content_hash = ?
        `)
        stmt.run(entry.timestamp, entry.contentHash)
        
        return {
          ...existing,
          copyCount: existing.copyCount + 1,
          timestamp: entry.timestamp
        }
      }

      // Insert new entry
      const stmt = this.db.prepare(`
        INSERT INTO clipboard_entries 
        (content, content_type, content_hash, source_app, window_title, timestamp, is_favorite, size, app_icon, copy_count)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
        entry.copyCount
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
      // Escape special FTS5 characters and prepare query
      const sanitizedQuery = query.replace(/[^\w\s]/g, ' ').trim()
      if (!sanitizedQuery) return []
      
      // Use prefix matching for better results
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
      // Fallback to LIKE search if FTS fails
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
         OR notes LIKE ?
      ORDER BY timestamp DESC
      LIMIT ?
    `)
    
    const searchPattern = `%${query}%`
    return stmt.all(searchPattern, searchPattern, searchPattern, searchPattern, searchPattern, limit) as ClipboardEntry[]
  }

  rebuildSearchIndex(): boolean {
    if (!this.db) return false

    try {
      // Clear and rebuild FTS index
      this.db.exec('DELETE FROM clipboard_search')
      
      const stmt = this.db.prepare(`
        INSERT INTO clipboard_search(rowid, content, content_type, source_app, window_title, notes)
        SELECT id, content, content_type, source_app, window_title, notes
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
        SET is_favorite = 1 - is_favorite
        WHERE id = ?
      `)
      stmt.run(id)
      return true
    } catch (error) {
      console.error('Error toggling favorite:', error)
      return false
    }
  }

  updateNotes(id: number, notes: string): boolean {
    if (!this.db) return false

    try {
      const stmt = this.db.prepare(`
        UPDATE clipboard_entries 
        SET notes = ?
        WHERE id = ?
      `)
      stmt.run(notes, id)
      return true
    } catch (error) {
      console.error('Error updating notes:', error)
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

  clearOldEntries(daysOld: number): number {
    if (!this.db) return 0

    const cutoffTimestamp = Date.now() - (daysOld * 24 * 60 * 60 * 1000)
    
    try {
      const stmt = this.db.prepare(`
        DELETE FROM clipboard_entries 
        WHERE timestamp < ? AND is_favorite = 0
      `)
      const result = stmt.run(cutoffTimestamp)
      return result.changes
    } catch (error) {
      console.error('Error clearing old entries:', error)
      return 0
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
