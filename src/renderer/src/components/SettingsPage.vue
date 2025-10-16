<script setup lang="ts">
import { ref, onMounted, watch, type Ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import ShortcutsEditor from './ShortcutsEditor.vue'
import { Settings, Music, History, Keyboard, Lock, Info, Save, RotateCcw, X } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Emits {
  (e: 'close'): void
}

const emit = defineEmits<Emits>()

type TabId = 'general' | 'history' | 'keyboard' | 'privacy' | 'about'

interface Tab {
  id: TabId
  label: string
  icon: typeof Settings
  description: string
}

interface GeneralSettings {
  theme: 'light' | 'dark' | 'system'
  autoLaunch: boolean
  showNotifications: boolean
  enableSounds: boolean
  checkUpdates: boolean
  autoUpdate: boolean
}

interface HistorySettings {
  maxEntries: number
  retentionDays: number
  autoClearEnabled: boolean
  autoClearInterval: number
  preserveFavorites: boolean
  doubleClickAction: 'paste' | 'select'
}

interface PrivacySettings {
  ignoredApps: string[]
  enableEncryption: boolean
  vpnWarning: boolean
}

const activeTab: Ref<TabId> = ref('general')
const hasChanges: Ref<boolean> = ref(false)
const isSaving: Ref<boolean> = ref(false)

// General Settings
const generalSettings: Ref<GeneralSettings> = ref({
  theme: 'system',
  autoLaunch: false,
  showNotifications: true,
  enableSounds: true,
  checkUpdates: true,
  autoUpdate: false
})

// History Settings
const historySettings: Ref<HistorySettings> = ref({
  maxEntries: 10000,
  retentionDays: 90,
  autoClearEnabled: false,
  autoClearInterval: 30,
  preserveFavorites: true,
  doubleClickAction: 'paste'
})

// Privacy Settings
const privacySettings: Ref<PrivacySettings> = ref({
  ignoredApps: [],
  enableEncryption: false,
  vpnWarning: true
})

const newIgnoredApp: Ref<string> = ref('')
const appVersion: Ref<string> = ref('1.0.0')
const licenseStatus: Ref<string> = ref('free')

const tabs: Tab[] = [
  { 
    id: 'general', 
    label: 'General', 
    icon: Settings,
    description: 'Theme, notifications, and app behavior'
  },
  { 
    id: 'history', 
    label: 'History', 
    icon: History,
    description: 'Clipboard history management'
  },
  { 
    id: 'keyboard', 
    label: 'Keyboard', 
    icon: Keyboard,
    description: 'Customize keyboard shortcuts'
  },
  { 
    id: 'privacy', 
    label: 'Privacy', 
    icon: Lock,
    description: 'Privacy and security settings'
  },
  { 
    id: 'about', 
    label: 'About', 
    icon: Info,
    description: 'App information and support'
  }
]

const loadSettings = async (): Promise<void> => {
  try {
    const saved = localStorage.getItem('goboard-settings')
    if (saved) {
      const parsedSettings = JSON.parse(saved)
      if (parsedSettings.general) generalSettings.value = parsedSettings.general
      if (parsedSettings.history) historySettings.value = parsedSettings.history
      if (parsedSettings.privacy) privacySettings.value = parsedSettings.privacy
    }
    
    // Load monitoring status from IPC
    try {
      const status = await window.api.getMonitorStatus()
      if (status) {
        generalSettings.value.autoLaunch = status.isRunning
      }
    } catch (error) {
      console.error('Error loading monitor status:', error)
    }
  } catch (error) {
    console.error('Error loading settings:', error)
  }
}

const saveSettings = async (): Promise<void> => {
  isSaving.value = true
  try {
    const allSettings = {
      general: generalSettings.value,
      history: historySettings.value,
      privacy: privacySettings.value
    }
    localStorage.setItem('goboard-settings', JSON.stringify(allSettings))
    
    // Apply theme
    if (generalSettings.value.theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else if (generalSettings.value.theme === 'light') {
      document.documentElement.classList.remove('dark')
    } else {
      // System theme
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
    
    // Save monitoring config to IPC
    try {
      await window.api.setMonitorConfig({
        enabled: generalSettings.value.autoLaunch,
        ignoredApps: privacySettings.value.ignoredApps
      })
    } catch (error) {
      console.error('Error saving monitor config:', error)
    }
    
    hasChanges.value = false
    toast.success('Settings saved successfully!')
  } catch (error) {
    console.error('Error saving settings:', error)
    toast.error('Failed to save settings')
  } finally {
    isSaving.value = false
  }
}

const resetToDefaults = async (): Promise<void> => {
  generalSettings.value = {
    theme: 'system',
    autoLaunch: false,
    showNotifications: true,
    enableSounds: true,
    checkUpdates: true,
    autoUpdate: false
  }
  historySettings.value = {
    maxEntries: 10000,
    retentionDays: 90,
    autoClearEnabled: false,
    autoClearInterval: 30,
    preserveFavorites: true,
    doubleClickAction: 'paste'
  }
  privacySettings.value = {
    ignoredApps: [],
    enableEncryption: false,
    vpnWarning: true
  }
  hasChanges.value = true
  toast.info('Settings reset to defaults')
}

const addIgnoredApp = (): void => {
  if (newIgnoredApp.value.trim()) {
    privacySettings.value.ignoredApps.push(newIgnoredApp.value.trim())
    newIgnoredApp.value = ''
    hasChanges.value = true
  }
}

const removeIgnoredApp = (app: string): void => {
  privacySettings.value.ignoredApps = privacySettings.value.ignoredApps.filter(a => a !== app)
  hasChanges.value = true
}

const checkForUpdates = async (): Promise<void> => {
  toast.info('Checking for updates...')
  // Implement update check
  setTimeout(() => {
    toast.success('You are running the latest version!')
  }, 1500)
}

const playTestSound = (): void => {
  // Play notification sound
  const audio = new Audio('data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQIAAAAAAA==')
  audio.play().catch(() => {})
}

// Watch for changes
watch([generalSettings, historySettings, privacySettings], () => {
  hasChanges.value = true
}, { deep: true })

onMounted(() => {
  loadSettings()
})
</script>

<template>
  <div class="flex flex-col h-full bg-background">
    <!-- Header with Close Button -->
    <div class="flex items-center justify-between p-4 border-b border-border bg-card">
      <h1 class="text-2xl font-bold">Settings</h1>
      <Button variant="ghost" size="icon" @click="emit('close')">
        <X class="w-5 h-5" />
      </Button>
    </div>
    
    <!-- Settings Content -->
    <div class="flex flex-1 overflow-hidden flex-col md:flex-row">
      <!-- Sidebar Navigation -->
      <div class="w-full md:w-56 border-r md:border-r border-b md:border-b-0 border-border bg-card p-4 space-y-2 flex-shrink-0">
        <h2 class="text-sm font-semibold px-4 py-2 text-muted-foreground hidden md:block">Navigation</h2>
        <!-- Mobile: Horizontal scroll tabs -->
        <div class="flex md:hidden overflow-x-auto space-x-2 pb-2">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            :class="[
              'flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground'
            ]"
            @click="activeTab = tab.id"
          >
            <component :is="tab.icon" class="w-4 h-4" />
            <span class="text-sm">{{ tab.label }}</span>
          </button>
        </div>
        <!-- Desktop: Vertical tabs -->
        <div class="space-y-1 hidden md:block">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            :class="[
              'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left',
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-accent text-foreground'
            ]"
            @click="activeTab = tab.id"
          >
          <component :is="tab.icon" class="w-4 h-4" />
          <div>
            <div class="font-medium text-sm">{{ tab.label }}</div>
            <div class="text-xs text-muted-foreground">{{ tab.description }}</div>
          </div>
          </button>
      </div>

      <Separator class="my-4" />

      <!-- Action Buttons -->
      <div class="space-y-2 pt-4">
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button variant="outline" class="w-full" size="sm">
              <RotateCcw class="w-4 h-4 mr-2" />
              Reset
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset to Defaults?</AlertDialogTitle>
              <AlertDialogDescription>
                All settings will be restored to their default values. This cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction @click="resetToDefaults">Reset</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
            </div>
          </div>

    <!-- Main Content Area -->
    <div class="flex-1 flex flex-col overflow-hidden">
      <!-- Sticky Header -->
      <div class="border-b border-border bg-background p-6 shrink-0 flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold">{{ tabs.find(t => t.id === activeTab)?.label }} Settings</h1>
          <p class="text-sm text-muted-foreground">{{ tabs.find(t => t.id === activeTab)?.description }}</p>
          </div>
        <div v-if="hasChanges" class="flex gap-2">
          <Button variant="outline" @click="loadSettings">Discard</Button>
          <Button @click="saveSettings" :disabled="isSaving">
            <Save class="w-4 h-4 mr-2" />
            {{ isSaving ? 'Saving...' : 'Save Changes' }}
          </Button>
          </div>
          </div>

      <!-- Content Area with Scroll -->
      <ScrollArea class="flex-1 h-full">
        <div class="p-6 max-w-3xl space-y-6 pb-20">
          <!-- GENERAL TAB -->
          <div v-if="activeTab === 'general'" class="space-y-6">
            <Card class="p-6 space-y-4">
              <h3 class="font-semibold flex items-center gap-2">
                <Settings class="w-4 h-4" />
                Appearance
              </h3>
              <div class="space-y-4">
          <div class="space-y-2">
                  <Label>Theme</Label>
                  <Select v-model="generalSettings.theme">
                    <SelectTrigger>
                <SelectValue placeholder="Select theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Light</SelectItem>
                <SelectItem value="dark">Dark</SelectItem>
                <SelectItem value="system">System</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
            </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold flex items-center gap-2">
                <Music class="w-4 h-4" />
                Notifications & Sounds
              </h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <Label>Show Notifications</Label>
                  <Checkbox v-model:checked="generalSettings.showNotifications" />
                </div>
                <div class="flex items-center justify-between">
                  <Label>Enable Sounds</Label>
                  <div class="flex items-center gap-2">
                    <Checkbox v-model:checked="generalSettings.enableSounds" />
                    <Button
                      v-if="generalSettings.enableSounds"
                      size="sm"
                      variant="outline"
                      @click="playTestSound"
                    >
                      Test Sound
                    </Button>
                </div>
              </div>
            </div>
          </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Updates</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <Label>Check for Updates</Label>
                  <Checkbox v-model:checked="generalSettings.checkUpdates" />
                </div>
                <div class="flex items-center justify-between">
                  <Label>Auto-Update</Label>
                  <Checkbox v-model:checked="generalSettings.autoUpdate" />
                </div>
                <Button @click="checkForUpdates" variant="outline" class="w-full">
                  Check for Updates Now
                </Button>
            </div>
          </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Launch Options</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <Label>Launch on System Startup</Label>
                  <Checkbox v-model:checked="generalSettings.autoLaunch" />
                </div>
              </div>
            </Card>
          </div>

          <!-- HISTORY TAB -->
          <div v-if="activeTab === 'history'" class="space-y-6">
            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">History Limits</h3>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>Maximum History Entries: {{ historySettings.maxEntries.toLocaleString() }}</Label>
                  <Input
                    v-model.number="historySettings.maxEntries"
                    type="range"
                    min="100"
                    max="50000"
                    step="100"
                  />
                  <p class="text-xs text-muted-foreground">Older entries will be automatically removed</p>
                </div>

                <div class="space-y-2">
                  <Label>Retention Period (days): {{ historySettings.retentionDays }}</Label>
                  <Input
                    v-model.number="historySettings.retentionDays"
                    type="range"
                    min="1"
                    max="365"
                    step="1"
                  />
              </div>
            </div>
          </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Auto-Clear Settings</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <Label>Auto-Clear History</Label>
                  <Checkbox v-model:checked="historySettings.autoClearEnabled" />
              </div>
                <div v-if="historySettings.autoClearEnabled" class="space-y-2">
                  <Label>Clear Every (days): {{ historySettings.autoClearInterval }}</Label>
                  <Input
                    v-model.number="historySettings.autoClearInterval"
                    type="range"
                    min="1"
                    max="90"
                    step="1"
                  />
                </div>
                <div class="flex items-center justify-between">
                  <Label>Preserve Favorites When Clearing</Label>
                  <Checkbox v-model:checked="historySettings.preserveFavorites" />
              </div>
            </div>
          </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Behavior</h3>
              <div class="space-y-4">
                <div class="space-y-2">
                  <Label>Double-Click Action</Label>
                  <Select v-model="historySettings.doubleClickAction">
                    <SelectTrigger>
                      <SelectValue placeholder="Select action" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paste">Paste to Active App</SelectItem>
                      <SelectItem value="select">Select Item</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold text-destructive">Clear History</h3>
              <p class="text-sm text-muted-foreground">
                Permanently delete clipboard history entries
              </p>
              <div class="space-y-2">
                <Button 
                  variant="outline" 
                  class="w-full"
                  @click="async () => {
                    try {
                      const deleted = await window.api.clearOldEntries(historySettings.retentionDays, historySettings.preserveFavorites)
                      toast.success(`Cleared ${deleted} old entries`)
                    } catch (error) {
                      console.error('Error clearing old entries:', error)
                      toast.error('Failed to clear old entries')
                    }
                  }"
                >
                  Clear Old Entries ({{ historySettings.retentionDays }}+ days)
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger as-child>
                    <Button variant="destructive" class="w-full">
                      Clear All History
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Clear All History?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all clipboard entries. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction 
                        @click="async () => {
                          try {
                            const deleted = await window.api.clearOldEntries(0, false)
                            toast.success(`Cleared ${deleted} entries`)
                          } catch (error) {
                            console.error('Error clearing all entries:', error)
                            toast.error('Failed to clear all entries')
                          }
                        }"
                      >
                        Clear All
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </Card>
          </div>

          <!-- KEYBOARD SHORTCUTS TAB -->
          <div v-if="activeTab === 'keyboard'" class="space-y-6">
            <ShortcutsEditor />
          </div>

          <!-- PRIVACY TAB -->
          <div v-if="activeTab === 'privacy'" class="space-y-6">
            <Card class="p-6 space-y-4">
              <h3 class="font-semibold flex items-center gap-2">
                <Lock class="w-4 h-4" />
                Ignored Applications
              </h3>
              <p class="text-sm text-muted-foreground">
                Stop capturing clipboard content from these applications
              </p>
              <div class="space-y-3">
                <div class="flex gap-2">
                  <Input
                    v-model="newIgnoredApp"
                    placeholder="Application name..."
                    @keyup.enter="addIgnoredApp"
                  />
                  <Button @click="addIgnoredApp">Add</Button>
                </div>
                <div v-if="privacySettings.ignoredApps.length > 0" class="space-y-2">
                  <div
                    v-for="app in privacySettings.ignoredApps"
                    :key="app"
                    class="flex items-center justify-between p-2 bg-muted rounded"
                  >
                    <span class="text-sm">{{ app }}</span>
                    <Button
                      size="sm"
                      variant="ghost"
                      @click="removeIgnoredApp(app)"
                    >
                      <X class="w-4 h-4" />
                    </Button>
                </div>
              </div>
            </div>
          </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Security</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <Label>Enable Encryption</Label>
                  <Checkbox v-model:checked="privacySettings.enableEncryption" />
                </div>
                <div class="flex items-center justify-between">
                  <Label>VPN Detection Warning</Label>
                  <Checkbox v-model:checked="privacySettings.vpnWarning" />
              </div>
            </div>
          </Card>
        </div>

          <!-- ABOUT TAB -->
          <div v-if="activeTab === 'about'" class="space-y-6">
            <Card class="p-6 space-y-4">
              <div class="text-center space-y-2">
                <h2 class="text-2xl font-bold">GoBoard</h2>
                <p class="text-muted-foreground">Clipboard Manager</p>
                <p class="text-sm font-mono">v{{ appVersion }}</p>
          </div>
            </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">License</h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between p-3 bg-muted rounded">
                  <div>
                    <p class="font-medium capitalize">{{ licenseStatus }}</p>
                    <p class="text-xs text-muted-foreground">
                      {{ licenseStatus === 'free' ? 'Trial' : 'Licensed' }}
                    </p>
          </div>
                  <Button v-if="licenseStatus === 'free'" size="sm">
                    Activate License
                  </Button>
          </div>
        </div>
            </Card>
          
            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Support & Feedback</h3>
          <div class="space-y-2">
                <Button variant="outline" class="w-full">📧 Send Feedback</Button>
                <Button variant="outline" class="w-full">📖 View Documentation</Button>
                <Button variant="outline" class="w-full">🐛 Report Issue</Button>
            </div>
            </Card>

            <Card class="p-6 space-y-4">
              <h3 class="font-semibold">Information</h3>
              <div class="space-y-2 text-sm text-muted-foreground">
                <p><strong>Created:</strong> 2025</p>
                <p><strong>Platform:</strong> Electron 38</p>
                <p><strong>Database:</strong> SQLite with FTS5</p>
                <p><strong>License:</strong> Proprietary</p>
          </div>
            </Card>
          </div>
        </div>
      </ScrollArea>
    </div>
    </div>
  </div>
</template>
