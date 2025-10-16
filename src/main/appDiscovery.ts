import { exec } from 'child_process'
import { promisify } from 'util'
import { platform } from 'os'
import * as path from 'path'

const execPromise = promisify(exec)

export interface ActiveWindowInfo {
  appName: string
  windowTitle: string
  processPath?: string
  pid?: number
}

export interface DiscoveredApp {
  name: string
  path: string
  icon: string
  isRunning: boolean
}

/**
 * Get information about the currently active window
 */
export async function getActiveWindow(): Promise<ActiveWindowInfo> {
  const os = platform()
  
  try {
    switch (os) {
      case 'win32':
        return await getActiveWindowWindows()
      case 'darwin':
        return await getActiveWindowMac()
      case 'linux':
        return await getActiveWindowLinux()
      default:
        return getDefaultWindowInfo()
    }
  } catch (error) {
    console.error('Error getting active window:', error)
    return getDefaultWindowInfo()
  }
}

/**
 * Windows implementation using PowerShell
 */
async function getActiveWindowWindows(): Promise<ActiveWindowInfo> {
  try {
    const script = `
      Add-Type @"
        using System;
        using System.Runtime.InteropServices;
        using System.Text;
        public class Win32 {
          [DllImport("user32.dll")]
          public static extern IntPtr GetForegroundWindow();
          [DllImport("user32.dll")]
          public static extern int GetWindowText(IntPtr hWnd, StringBuilder text, int count);
          [DllImport("user32.dll")]
          public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);
        }
"@
      $hwnd = [Win32]::GetForegroundWindow()
      $title = New-Object System.Text.StringBuilder 256
      [void][Win32]::GetWindowText($hwnd, $title, 256)
      $pid = 0
      [void][Win32]::GetWindowThreadProcessId($hwnd, [ref]$pid)
      $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
      if ($process) {
        $result = @{
          AppName = $process.ProcessName
          WindowTitle = $title.ToString()
          ProcessPath = $process.Path
          Pid = $pid
        }
        $result | ConvertTo-Json -Compress
      }
    `
    
    const { stdout } = await execPromise(`powershell -Command "${script.replace(/\n/g, ' ')}"`)
    const result = JSON.parse(stdout.trim())
    
    return {
      appName: result.AppName || 'Unknown',
      windowTitle: result.WindowTitle || 'Unknown Window',
      processPath: result.ProcessPath,
      pid: result.Pid
    }
  } catch (error) {
    console.error('Windows active window error:', error)
    return getDefaultWindowInfo()
  }
}

/**
 * macOS implementation using AppleScript
 */
async function getActiveWindowMac(): Promise<ActiveWindowInfo> {
  try {
    const script = `
      tell application "System Events"
        set frontApp to first application process whose frontmost is true
        set appName to name of frontApp
        try
          set windowTitle to name of front window of frontApp
        on error
          set windowTitle to "Unknown Window"
        end try
        return appName & "|" & windowTitle
      end tell
    `
    
    const { stdout } = await execPromise(`osascript -e '${script}'`)
    const [appName, windowTitle] = stdout.trim().split('|')
    
    return {
      appName: appName || 'Unknown',
      windowTitle: windowTitle || 'Unknown Window'
    }
  } catch (error) {
    console.error('macOS active window error:', error)
    return getDefaultWindowInfo()
  }
}

/**
 * Linux implementation using wmctrl
 */
async function getActiveWindowLinux(): Promise<ActiveWindowInfo> {
  try {
    // Try wmctrl first
    const { stdout } = await execPromise('xdotool getactivewindow getwindowname')
    const windowTitle = stdout.trim()
    
    // Get process name
    const { stdout: pidOut } = await execPromise('xdotool getactivewindow getwindowpid')
    const pid = parseInt(pidOut.trim())
    
    const { stdout: nameOut } = await execPromise(`ps -p ${pid} -o comm=`)
    const appName = nameOut.trim()
    
    return {
      appName: appName || 'Unknown',
      windowTitle: windowTitle || 'Unknown Window',
      pid
    }
  } catch (error) {
    console.error('Linux active window error:', error)
    return getDefaultWindowInfo()
  }
}

/**
 * Discover running applications
 */
export async function discoverRunningApps(): Promise<DiscoveredApp[]> {
  const os = platform()
  
  try {
    switch (os) {
      case 'win32':
        return await discoverRunningAppsWindows()
      case 'darwin':
        return await discoverRunningAppsMac()
      case 'linux':
        return await discoverRunningAppsLinux()
      default:
        return []
    }
  } catch (error) {
    console.error('Error discovering apps:', error)
    return []
  }
}

async function discoverRunningAppsWindows(): Promise<DiscoveredApp[]> {
  try {
    const { stdout } = await execPromise('powershell -Command "Get-Process | Where-Object {$_.MainWindowTitle} | Select-Object ProcessName, Path | ConvertTo-Json"')
    const processes = JSON.parse(stdout)
    const processArray = Array.isArray(processes) ? processes : [processes]
    
    return processArray
      .filter(p => p.ProcessName && p.Path)
      .map(p => ({
        name: p.ProcessName,
        path: p.Path || '',
        icon: getIconForApp(p.ProcessName),
        isRunning: true
      }))
  } catch (error) {
    return []
  }
}

async function discoverRunningAppsMac(): Promise<DiscoveredApp[]> {
  try {
    const script = 'tell application "System Events" to get name of every application process whose background only is false'
    const { stdout } = await execPromise(`osascript -e '${script}'`)
    const apps = stdout.trim().split(', ')
    
    return apps.map(name => ({
      name,
      path: `/Applications/${name}.app`,
      icon: getIconForApp(name),
      isRunning: true
    }))
  } catch (error) {
    return []
  }
}

async function discoverRunningAppsLinux(): Promise<DiscoveredApp[]> {
  try {
    const { stdout } = await execPromise('ps aux | awk \'{print $11}\' | sort | uniq')
    const processes = stdout.trim().split('\n')
    
    return processes
      .filter(p => p && !p.startsWith('['))
      .map(p => {
        const name = path.basename(p)
        return {
          name,
          path: p,
          icon: getIconForApp(name),
          isRunning: true
        }
      })
  } catch (error) {
    return []
  }
}

function getDefaultWindowInfo(): ActiveWindowInfo {
  return {
    appName: 'Unknown',
    windowTitle: 'Unknown Window'
  }
}

function getIconForApp(appName: string): string {
  const iconMap: Record<string, string> = {
    'code': '💻',
    'vscode': '💻',
    'chrome': '🌐',
    'firefox': '🦊',
    'edge': '🌊',
    'msedge': '🌊',
    'safari': '🧭',
    'notepad': '📝',
    'notepad++': '📝',
    'terminal': '⌨️',
    'wt': '⌨️',
    'cmd': '⌨️',
    'powershell': '⚡',
    'slack': '💬',
    'discord': '🎮',
    'teams': '📞',
    'zoom': '📹',
    'figma': '🎨',
    'photoshop': '🎨',
    'illustrator': '🎨',
    'excel': '📊',
    'word': '📄',
    'outlook': '📧',
    'spotify': '🎵',
    'vlc': '🎬'
  }
  
  const lowerName = appName.toLowerCase()
  for (const [key, icon] of Object.entries(iconMap)) {
    if (lowerName.includes(key)) {
      return icon
    }
  }
  
  return '📋'
}

/**
 * Check if two app names match considering variations
 */
export function appNamesMatch(name1: string, name2: string): boolean {
  const normalize = (name: string) => name.toLowerCase().replace(/[^\w]/g, '')
  return normalize(name1) === normalize(name2)
}

/**
 * Match app name against a pattern (supports wildcards and regex)
 */
export function matchAppPattern(appName: string, pattern: string): boolean {
  // Check if pattern is a regex (starts with / and ends with /)
  if (pattern.startsWith('/') && pattern.endsWith('/')) {
    try {
      const regex = new RegExp(pattern.slice(1, -1), 'i')
      return regex.test(appName)
    } catch (error) {
      console.error('Invalid regex pattern:', pattern)
      return false
    }
  }
  
  // Convert wildcard pattern to regex
  const regexPattern = pattern
    .replace(/[.+^${}()|[\]\\]/g, '\\$&') // Escape special chars except *
    .replace(/\*/g, '.*') // Convert * to .*
  
  const regex = new RegExp(`^${regexPattern}$`, 'i')
  return regex.test(appName)
}
