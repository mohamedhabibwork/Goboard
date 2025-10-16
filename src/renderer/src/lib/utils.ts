import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

// ============ CLIPBOARD TYPE DETECTION ============

export const detectContentType = (content: string): 'text' | 'url' | 'email' | 'color' | 'file' | 'html' | 'json' => {
  // Check for URL
  if (isUrl(content)) return 'url'
  
  // Check for Email
  if (isEmail(content)) return 'email'
  
  // Check for Color (HEX, RGB, HSL)
  if (isColor(content)) return 'color'
  
  // Check for File Path
  if (isFilePath(content)) return 'file'
  
  // Check for HTML
  if (isHtml(content)) return 'html'
  
  // Check for JSON
  if (isJson(content)) return 'json'
  
  return 'text'
}

export const isUrl = (content: string): boolean => {
  try {
    new URL(content)
    return true
  } catch {
    return false
  }
}

export const isEmail = (content: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(content.trim())
}

export const isColor = (content: string): boolean => {
  const trimmed = content.trim()
  // HEX colors
  if (/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(trimmed)) return true
  // RGB/RGBA
  if (/^rgb\(\d+,\s*\d+,\s*\d+\)$/.test(trimmed)) return true
  if (/^rgba\(\d+,\s*\d+,\s*\d+,\s*[\d.]+\)$/.test(trimmed)) return true
  // HSL/HSLA
  if (/^hsl\(\d+,\s*\d+%,\s*\d+%\)$/.test(trimmed)) return true
  if (/^hsla\(\d+,\s*\d+%,\s*\d+%,\s*[\d.]+\)$/.test(trimmed)) return true
  return false
}

export const isFilePath = (content: string): boolean => {
  const trimmed = content.trim()
  return /^[A-Za-z]:\\|^\/|^~\/|^\.\//.test(trimmed)
}

export const isHtml = (content: string): boolean => {
  return /<[a-z][\s\S]*>/i.test(content.trim())
}

export const isJson = (content: string): boolean => {
  try {
    JSON.parse(content)
    return true
  } catch {
    return false
  }
}

// ============ TEXT FORMATTING ============

export const formatTextLowercase = (text: string): string => text.toLowerCase()

export const formatTextUppercase = (text: string): string => text.toUpperCase()

export const formatTextCapitalize = (text: string): string => {
  return text
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ')
}

export const formatTextTrim = (text: string): string => {
  return text
    .split('\n')
    .map(line => line.trim())
    .join('\n')
    .trim()
}

export const formatTextRemoveExtraWhitespace = (text: string): string => {
  return text
    .split('\n')
    .map(line => line.replace(/\s+/g, ' ').trim())
    .filter(line => line.length > 0)
    .join('\n')
}

export const formatTextDeduplicate = (text: string): string => {
  const lines = text.split('\n')
  const seen = new Set<string>()
  return lines.filter(line => {
    if (seen.has(line)) return false
    seen.add(line)
    return true
  }).join('\n')
}

export const formatTextReverseLines = (text: string): string => {
  return text.split('\n').reverse().join('\n')
}

export const formatTextSortLines = (text: string): string => {
  return text.split('\n').sort().join('\n')
}

// ============ COLOR UTILITIES ============

export const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      }
    : null
}

export const rgbToHex = (r: number, g: number, b: number): string => {
  return '#' + [r, g, b].map(x => {
    const hex = x.toString(16)
    return hex.length === 1 ? '0' + hex : hex
  }).join('').toUpperCase()
}

export const hexToHsl = (hex: string): { h: number; s: number; l: number } | null => {
  const rgb = hexToRgb(hex)
  if (!rgb) return null

  let r = rgb.r / 255
  let g = rgb.g / 255
  let b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  let h = 0
  let s = 0
  const l = (max + min) / 2

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break
      case g: h = ((b - r) / d + 2) / 6; break
      case b: h = ((r - g) / d + 4) / 6; break
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  }
}

// ============ DATE/TIME UTILITIES ============

export const formatRelativeTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return 'just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`
  
  return date.toLocaleDateString()
}

export const formatAbsoluteTime = (timestamp: number): string => {
  const date = new Date(timestamp)
  return date.toLocaleString()
}

// ============ SIZE UTILITIES ============

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

// ============ STRING UTILITIES ============

export const truncateString = (str: string, length: number, suffix = '...'): string => {
  if (str.length <= length) return str
  return str.substring(0, length - suffix.length) + suffix
}

export const sanitizeString = (str: string): string => {
  return str.replace(/[<>\"'&]/g, char => ({
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '&': '&amp;'
  }[char] || char))
}

export const highlightMatches = (text: string, query: string): string => {
  if (!query) return text
  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// ============ VALIDATION UTILITIES ============

export const isValidUrl = (url: string): boolean => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email.trim())
}

export const isValidJson = (json: string): boolean => {
  try {
    JSON.parse(json)
    return true
  } catch {
    return false
  }
}

// ============ ARRAY UTILITIES ============

export const deduplicateArray = <T>(arr: T[], key?: (item: T) => unknown): T[] => {
  if (!key) return [...new Set(arr)]
  const seen = new Set()
  return arr.filter(item => {
    const k = key(item)
    if (seen.has(k)) return false
    seen.add(k)
    return true
  })
}

export const chunkArray = <T>(arr: T[], size: number): T[][] => {
  const chunks: T[][] = []
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size))
  }
  return chunks
}
