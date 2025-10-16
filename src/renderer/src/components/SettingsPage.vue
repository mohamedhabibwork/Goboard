<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ApplicationManager from './ApplicationManager.vue'

const emit = defineEmits<{
  close: []
}>()

const activeTab = ref('general')
const showAppManager = ref(false)

// Keyboard shortcuts state
const shortcuts = ref({
  toggleWindow: 'Ctrl+Alt+V',
  copyEntry: 'Ctrl+Enter',
  addFavorite: 'Ctrl+Alt+F',
  deleteEntry: 'Delete',
  searchFocus: 'Ctrl+F',
  pauseResume: 'Ctrl+Alt+P',
  openSettings: 'Ctrl+Alt+S'
})

const editingShortcut = ref<string | null>(null)
const recordingKeys = ref<string[]>([])
const isRecording = ref(false)

// All settings state
const settings = ref({
  general: {
    enableMonitoring: true,
    autoLaunch: false,
    theme: 'system',
    language: 'en',
    showNotifications: true,
    minimizeToTray: true
  },
  storage: {
    databasePath: '~/.goboard/clipboard.db',
    maxEntries: 10000,
    retentionDays: 30,
    autoCleanup: true
  },
  monitoring: {
    captureInterval: 500,
    monitorWhenInactive: true,
    pauseAfterMinutes: 0,
    ignoreDuplicates: true,
    minContentSize: 0,
    filterMode: 'blacklist' as 'blacklist' | 'whitelist' | 'smart',
    excludeApps: [] as string[],
    includeApps: [] as string[]
  },
  sensitive: {
    warnSensitiveData: true,
    autoMaskSensitive: true,
    autoDeleteSensitive: false,
    sensitiveDeleteAfterHours: 24
  },
  window: {
    position: 'center',
    stayOnTop: false,
    showAnimation: true,
    rememberSize: true,
    minWidth: 800,
    minHeight: 600
  },
  appearance: {
    fontSize: 12,
    itemHeight: 50,
    iconSize: 24,
    previewTruncation: 100,
    timestampFormat: 'relative',
    compactMode: false
  },
  advanced: {
    enableEncryption: false,
    loggingLevel: 'info',
    performanceMode: false,
    developerTools: false
  }
})

const tabs = [
  { id: 'general', label: 'General', icon: '⚙️' },
  { id: 'storage', label: 'Storage', icon: '💾' },
  { id: 'monitoring', label: 'Monitoring', icon: '👁️' },
  { id: 'apps', label: 'Apps', icon: '🎯' },
  { id: 'sensitive', label: 'Security', icon: '🔒' },
  { id: 'shortcuts', label: 'Shortcuts', icon: '⌨️' },
  { id: 'window', label: 'Window', icon: '🪟' },
  { id: 'appearance', label: 'Appearance', icon: '🎨' },
  { id: 'advanced', label: 'Advanced', icon: '🔧' }
]

onMounted(() => {
  const saved = localStorage.getItem('goboard-settings')
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      settings.value = { ...settings.value, ...parsed }
    } catch (e) {
      console.error('Failed to load settings')
    }
  }
  
  const savedShortcuts = localStorage.getItem('goboard-shortcuts')
  if (savedShortcuts) {
    try {
      shortcuts.value = { ...shortcuts.value, ...JSON.parse(savedShortcuts) }
    } catch (e) {
      console.error('Failed to load shortcuts')
    }
  }
})

const startRecording = (shortcutKey: string) => {
  editingShortcut.value = shortcutKey
  isRecording.value = true
  recordingKeys.value = []
  
  document.addEventListener('keydown', handleKeyDown)
  document.addEventListener('keyup', handleKeyUp)
}

const stopRecording = () => {
  isRecording.value = false
  editingShortcut.value = null
  recordingKeys.value = []
  
  document.removeEventListener('keydown', handleKeyDown)
  document.removeEventListener('keyup', handleKeyUp)
}

const handleKeyDown = (e: KeyboardEvent) => {
  e.preventDefault()
  
  const keys: string[] = []
  
  if (e.ctrlKey) keys.push('Ctrl')
  if (e.altKey) keys.push('Alt')
  if (e.shiftKey) keys.push('Shift')
  if (e.metaKey) keys.push('Cmd')
  
  // Add the main key (not a modifier)
  if (!['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
    let mainKey = e.key
    if (mainKey === ' ') mainKey = 'Space'
    if (mainKey.length === 1) mainKey = mainKey.toUpperCase()
    keys.push(mainKey)
  }
  
  recordingKeys.value = keys
  
  // If we have modifiers + a main key, save it
  if (keys.length >= 2 && !['Control', 'Alt', 'Shift', 'Meta'].includes(keys[keys.length - 1])) {
    const shortcutString = keys.join('+')
    if (editingShortcut.value) {
      shortcuts.value[editingShortcut.value] = shortcutString
      localStorage.setItem('goboard-shortcuts', JSON.stringify(shortcuts.value))
    }
    stopRecording()
  }
}

const handleKeyUp = () => {
  // Keep recording until we get a valid combination
}

const cancelRecording = () => {
  stopRecording()
}

const saveSettings = async () => {
  localStorage.setItem('goboard-settings', JSON.stringify(settings.value))
  
  // Apply monitoring settings to clipboard monitor
  try {
    await window.api.setMonitorConfig({
      filterMode: settings.value.monitoring.filterMode,
      excludeApps: settings.value.monitoring.excludeApps,
      includeApps: settings.value.monitoring.includeApps,
      captureInterval: settings.value.monitoring.captureInterval,
      ignoreDuplicates: settings.value.monitoring.ignoreDuplicates,
      minContentSize: settings.value.monitoring.minContentSize
    })
  } catch (error) {
    console.error('Failed to update monitor config:', error)
  }
  
  alert('Settings saved!')
}

const resetSettings = () => {
  if (confirm('Reset all settings to defaults?')) {
    localStorage.removeItem('goboard-settings')
    location.reload()
  }
}

const clearHistory = async () => {
  if (confirm('Clear all clipboard history? This cannot be undone.')) {
    await window.api.clearOldEntries(0)
    alert('History cleared')
  }
}

const exportSettings = () => {
  const blob = new Blob([JSON.stringify(settings.value, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `goboard-settings-${Date.now()}.json`
  a.click()
}

const rebuildSearchIndex = async () => {
  if (confirm('Rebuild the search index? This will improve search performance for existing entries.')) {
    try {
      await window.api.rebuildSearchIndex()
      alert('Search index rebuilt successfully!')
    } catch (error) {
      console.error('Failed to rebuild search index:', error)
      alert('Failed to rebuild search index')
    }
  }
}

const openAppManager = () => {
  showAppManager.value = true
}

const closeAppManager = () => {
  showAppManager.value = false
}

const saveAppFilters = (excludedApps: string[], includedApps: string[]) => {
  settings.value.monitoring.excludeApps = excludedApps
  settings.value.monitoring.includeApps = includedApps
  localStorage.setItem('goboard-settings', JSON.stringify(settings.value))
}
</script>

<template>
  <div class="h-full flex flex-col bg-base-100">
    <div class="p-4 border-b border-base-300 flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold">Settings</h1>
        <p class="text-sm text-base-content/60">Configure GoBoard preferences</p>
      </div>
      <button @click="$emit('close')" class="btn btn-ghost btn-circle">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div class="flex-1 flex overflow-hidden">
      <div class="w-64 border-r border-base-300 p-4 overflow-y-auto bg-base-200">
        <ul class="menu">
          <li v-for="tab in tabs" :key="tab.id">
            <a @click="activeTab = tab.id" :class="{ 'active': activeTab === tab.id }">
              <span class="text-xl">{{ tab.icon }}</span>
              <span>{{ tab.label }}</span>
            </a>
          </li>
        </ul>
      </div>

      <div class="flex-1 overflow-y-auto p-6">
        <!-- General -->
        <div v-if="activeTab === 'general'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">General Settings</h2>
          
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.general.enableMonitoring" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Enable Monitoring</span>
              <p class="text-xs text-base-content/60">Capture clipboard automatically</p></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.general.autoLaunch" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Launch on Startup</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.general.minimizeToTray" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Minimize to Tray</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.general.showNotifications" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Show Notifications</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Theme</span></label>
            <select v-model="settings.general.theme" class="select select-bordered max-w-xs">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>

        <!-- Storage -->
        <div v-if="activeTab === 'storage'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Storage & Database</h2>
          
          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Max Entries</span>
            <span class="label-text-alt">{{ settings.storage.maxEntries.toLocaleString() }}</span></label>
            <input type="range" v-model.number="settings.storage.maxEntries" min="100" max="50000" step="100" class="range range-primary" />
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Keep History (days)</span>
            <span class="label-text-alt">{{ settings.storage.retentionDays }}</span></label>
            <input type="range" v-model.number="settings.storage.retentionDays" min="1" max="365" class="range range-primary" />
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.storage.autoCleanup" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Auto-Cleanup Old Entries</span></div>
            </label>
          </div>

          <div class="divider text-error">Danger Zone</div>
          <button @click="clearHistory" class="btn btn-error btn-sm">Clear All History</button>
        </div>

        <!-- Monitoring -->
        <div v-if="activeTab === 'monitoring'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Clipboard Monitoring</h2>
          
          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Capture Interval (ms)</span>
            <span class="label-text-alt">{{ settings.monitoring.captureInterval }}</span></label>
            <input type="range" v-model.number="settings.monitoring.captureInterval" min="100" max="5000" step="100" class="range range-primary" />
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.monitoring.monitorWhenInactive" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Monitor When Inactive</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.monitoring.ignoreDuplicates" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Ignore Duplicates</span></div>
            </label>
          </div>
        </div>

        <!-- Apps -->
        <div v-if="activeTab === 'apps'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Application Filtering</h2>
          
          <div class="alert alert-info">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Control which applications GoBoard monitors</span>
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Filter Mode</span></label>
            <select v-model="settings.monitoring.filterMode" class="select select-bordered">
              <option value="blacklist">Blacklist (All except selected)</option>
              <option value="whitelist">Whitelist (Only selected)</option>
              <option value="smart">Smart Mode</option>
            </select>
          </div>

          <button @click="openAppManager" class="btn btn-primary btn-sm">Manage Applications</button>
          
          <div class="stats shadow w-full mt-4">
            <div class="stat">
              <div class="stat-title">Excluded Apps</div>
              <div class="stat-value text-error text-2xl">{{ settings.monitoring.excludeApps?.length || 0 }}</div>
            </div>
            <div class="stat">
              <div class="stat-title">Included Apps</div>
              <div class="stat-value text-success text-2xl">{{ settings.monitoring.includeApps?.length || 0 }}</div>
            </div>
          </div>
        </div>

        <!-- Sensitive -->
        <div v-if="activeTab === 'sensitive'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Security & Sensitive Data</h2>
          
          <div class="alert alert-warning">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Protect sensitive data like API keys</span>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.sensitive.warnSensitiveData" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Warn on Sensitive Data</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.sensitive.autoMaskSensitive" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Auto-Mask Sensitive</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.sensitive.autoDeleteSensitive" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Auto-Delete Sensitive</span></div>
            </label>
          </div>
        </div>

        <!-- Shortcuts -->
        <div v-if="activeTab === 'shortcuts'" class="space-y-3 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Keyboard Shortcuts</h2>
          
          <div class="alert alert-info mb-4">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Click "Edit" to record a new shortcut. Press the desired key combination.</span>
          </div>
          
          <!-- Toggle Window -->
          <div class="card bg-base-200">
            <div class="card-body p-4 flex-row items-center justify-between">
              <div>
                <h3 class="font-medium">Toggle Window</h3>
                <p class="text-xs text-base-content/60">Show/hide main window</p>
              </div>
              <div class="flex gap-2 items-center">
                <div v-if="editingShortcut === 'toggleWindow'" class="flex gap-2 items-center">
                  <span class="text-sm text-primary">{{ recordingKeys.join('+') || 'Press keys...' }}</span>
                  <button @click="cancelRecording" class="btn btn-error btn-xs">Cancel</button>
                </div>
                <div v-else class="flex gap-2 items-center">
                  <div class="flex gap-1">
                    <kbd v-for="(key, idx) in shortcuts.toggleWindow.split('+')" :key="idx" class="kbd kbd-sm">{{ key }}</kbd>
                  </div>
                  <button @click="startRecording('toggleWindow')" class="btn btn-ghost btn-xs">Edit</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Copy Entry -->
          <div class="card bg-base-200">
            <div class="card-body p-4 flex-row items-center justify-between">
              <div>
                <h3 class="font-medium">Copy Entry</h3>
                <p class="text-xs text-base-content/60">Copy selected entry</p>
              </div>
              <div class="flex gap-2 items-center">
                <div v-if="editingShortcut === 'copyEntry'" class="flex gap-2 items-center">
                  <span class="text-sm text-primary">{{ recordingKeys.join('+') || 'Press keys...' }}</span>
                  <button @click="cancelRecording" class="btn btn-error btn-xs">Cancel</button>
                </div>
                <div v-else class="flex gap-2 items-center">
                  <div class="flex gap-1">
                    <kbd v-for="(key, idx) in shortcuts.copyEntry.split('+')" :key="idx" class="kbd kbd-sm">{{ key }}</kbd>
                  </div>
                  <button @click="startRecording('copyEntry')" class="btn btn-ghost btn-xs">Edit</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Add to Favorites -->
          <div class="card bg-base-200">
            <div class="card-body p-4 flex-row items-center justify-between">
              <div>
                <h3 class="font-medium">Add to Favorites</h3>
                <p class="text-xs text-base-content/60">Toggle favorite status</p>
              </div>
              <div class="flex gap-2 items-center">
                <div v-if="editingShortcut === 'addFavorite'" class="flex gap-2 items-center">
                  <span class="text-sm text-primary">{{ recordingKeys.join('+') || 'Press keys...' }}</span>
                  <button @click="cancelRecording" class="btn btn-error btn-xs">Cancel</button>
                </div>
                <div v-else class="flex gap-2 items-center">
                  <div class="flex gap-1">
                    <kbd v-for="(key, idx) in shortcuts.addFavorite.split('+')" :key="idx" class="kbd kbd-sm">{{ key }}</kbd>
                  </div>
                  <button @click="startRecording('addFavorite')" class="btn btn-ghost btn-xs">Edit</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Delete Entry -->
          <div class="card bg-base-200">
            <div class="card-body p-4 flex-row items-center justify-between">
              <div>
                <h3 class="font-medium">Delete Entry</h3>
                <p class="text-xs text-base-content/60">Remove selected entry</p>
              </div>
              <div class="flex gap-2 items-center">
                <div v-if="editingShortcut === 'deleteEntry'" class="flex gap-2 items-center">
                  <span class="text-sm text-primary">{{ recordingKeys.join('+') || 'Press keys...' }}</span>
                  <button @click="cancelRecording" class="btn btn-error btn-xs">Cancel</button>
                </div>
                <div v-else class="flex gap-2 items-center">
                  <div class="flex gap-1">
                    <kbd v-for="(key, idx) in shortcuts.deleteEntry.split('+')" :key="idx" class="kbd kbd-sm">{{ key }}</kbd>
                  </div>
                  <button @click="startRecording('deleteEntry')" class="btn btn-ghost btn-xs">Edit</button>
                </div>
              </div>
            </div>
          </div>

          <!-- Search Focus -->
          <div class="card bg-base-200">
            <div class="card-body p-4 flex-row items-center justify-between">
              <div>
                <h3 class="font-medium">Search Focus</h3>
                <p class="text-xs text-base-content/60">Focus search box</p>
              </div>
              <div class="flex gap-2 items-center">
                <div v-if="editingShortcut === 'searchFocus'" class="flex gap-2 items-center">
                  <span class="text-sm text-primary">{{ recordingKeys.join('+') || 'Press keys...' }}</span>
                  <button @click="cancelRecording" class="btn btn-error btn-xs">Cancel</button>
                </div>
                <div v-else class="flex gap-2 items-center">
                  <div class="flex gap-1">
                    <kbd v-for="(key, idx) in shortcuts.searchFocus.split('+')" :key="idx" class="kbd kbd-sm">{{ key }}</kbd>
                  </div>
                  <button @click="startRecording('searchFocus')" class="btn btn-ghost btn-xs">Edit</button>
                </div>
              </div>
            </div>
          </div>

          <div class="divider"></div>
          
          <!-- Fixed Shortcuts (not editable) -->
          <div class="card bg-base-200">
            <div class="card-body p-4">
              <h3 class="font-medium mb-2">Fixed Shortcuts</h3>
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span>Multi-select entries</span>
                  <div class="flex gap-1"><kbd class="kbd kbd-sm">Ctrl</kbd><span>+</span><kbd class="kbd kbd-sm">Click</kbd></div>
                </div>
                <div class="flex justify-between">
                  <span>Context menu</span>
                  <div class="flex gap-1"><kbd class="kbd kbd-sm">Right Click</kbd></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Window -->
        <div v-if="activeTab === 'window'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Window Behavior</h2>
          
          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Position</span></label>
            <select v-model="settings.window.position" class="select select-bordered">
              <option value="center">Center</option>
              <option value="last">Remember Last</option>
              <option value="mouse">Follow Mouse</option>
            </select>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.window.stayOnTop" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Always on Top</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.window.showAnimation" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Show Animations</span></div>
            </label>
          </div>
        </div>

        <!-- Appearance -->
        <div v-if="activeTab === 'appearance'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Appearance & Display</h2>
          
          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Font Size (pt)</span>
            <span class="label-text-alt">{{ settings.appearance.fontSize }}</span></label>
            <input type="range" v-model.number="settings.appearance.fontSize" min="8" max="18" class="range range-primary" />
          </div>

          <div class="form-control">
            <label class="label"><span class="label-text font-medium">Timestamp Format</span></label>
            <select v-model="settings.appearance.timestampFormat" class="select select-bordered">
              <option value="relative">Relative (5m ago)</option>
              <option value="absolute">Absolute (2:45 PM)</option>
            </select>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.appearance.compactMode" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Compact Mode</span></div>
            </label>
          </div>
        </div>

        <!-- Advanced -->
        <div v-if="activeTab === 'advanced'" class="space-y-4 max-w-2xl">
          <h2 class="text-xl font-bold mb-4">Advanced Settings</h2>
          
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.advanced.enableEncryption" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Database Encryption</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.advanced.performanceMode" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Performance Mode</span></div>
            </label>
          </div>

          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input type="checkbox" v-model="settings.advanced.developerTools" class="checkbox checkbox-primary" />
              <div><span class="label-text font-medium">Developer Tools</span></div>
            </label>
          </div>

          <div class="divider"></div>

          <div>
            <h3 class="font-semibold mb-3">Backup & Maintenance</h3>
            <div class="flex gap-2 flex-wrap">
              <button class="btn btn-outline btn-sm">Backup Database</button>
              <button class="btn btn-outline btn-sm">Restore from Backup</button>
              <button class="btn btn-outline btn-sm">Open Database Folder</button>
              <button @click="rebuildSearchIndex" class="btn btn-outline btn-sm">Rebuild Search Index</button>
            </div>
          </div>

          <div class="divider text-error">Danger Zone</div>

          <div class="flex gap-2">
            <button @click="exportSettings" class="btn btn-outline btn-sm">Export Settings</button>
            <button @click="resetSettings" class="btn btn-outline btn-error btn-sm">Reset All</button>
          </div>
        </div>
      </div>
    </div>

    <div class="p-4 border-t border-base-300 flex justify-end gap-2">
      <button @click="$emit('close')" class="btn btn-ghost">Cancel</button>
      <button @click="saveSettings" class="btn btn-primary">Save Settings</button>
    </div>

    <!-- Application Manager Modal -->
    <ApplicationManager
      v-if="showAppManager"
      :filter-mode="settings.monitoring.filterMode"
      :excluded-apps="settings.monitoring.excludeApps || []"
      :included-apps="settings.monitoring.includeApps || []"
      @close="closeAppManager"
      @save="saveAppFilters"
    />
  </div>
</template>
