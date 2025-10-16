<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

interface App {
  name: string
  path?: string
  icon: string
  isRunning: boolean
  copyCount?: number
  lastUsed?: number
  isExcluded: boolean
  isIncluded: boolean
}

const emit = defineEmits<{
  close: []
  save: [excludedApps: string[], includedApps: string[]]
}>()

const props = defineProps<{
  filterMode: 'blacklist' | 'whitelist' | 'smart'
  excludedApps: string[]
  includedApps: string[]
  useRegexPatterns?: boolean
}>()

const searchQuery = ref('')
const apps = ref<App[]>([])
const loading = ref(false)
const activeTab = ref<'running' | 'all'>('running')
const customPattern = ref('')
const showPatternInput = ref(false)
const useRegex = ref(props.useRegexPatterns || false)

const filteredApps = computed(() => {
  const query = searchQuery.value.toLowerCase()
  let filtered = apps.value.filter(app => 
    app.name.toLowerCase().includes(query) ||
    (app.path && app.path.toLowerCase().includes(query))
  )
  
  if (activeTab.value === 'running') {
    filtered = filtered.filter(app => app.isRunning)
  }
  
  return filtered
})

const runningAppsCount = computed(() => 
  apps.value.filter(app => app.isRunning).length
)

const selectedCount = computed(() => {
  if (props.filterMode === 'blacklist') {
    return apps.value.filter(app => app.isExcluded).length
  } else {
    return apps.value.filter(app => app.isIncluded).length
  }
})

onMounted(async () => {
  await loadApps()
})

const loadApps = async () => {
  loading.value = true
  try {
    // Try to get real running apps from native discovery
    const discovered = await window.api.discoverRunningApps()
    
    if (discovered && discovered.length > 0) {
      apps.value = discovered.map((app: any) => ({
        name: app.name,
        path: app.path,
        icon: app.icon,
        isRunning: app.isRunning,
        copyCount: 0,
        lastUsed: Date.now(),
        isExcluded: props.excludedApps.includes(app.name),
        isIncluded: props.includedApps.includes(app.name)
      }))
    } else {
      // Fallback to mock data if native discovery fails
      apps.value = []
    }
  } catch (error) {
    console.error('Failed to load apps:', error)
  } finally {
    loading.value = false
  }
}

const toggleApp = (app: App) => {
  if (props.filterMode === 'blacklist') {
    app.isExcluded = !app.isExcluded
  } else {
    app.isIncluded = !app.isIncluded
  }
}

const selectAll = () => {
  filteredApps.value.forEach(app => {
    if (props.filterMode === 'blacklist') {
      app.isExcluded = true
    } else {
      app.isIncluded = true
    }
  })
}

const deselectAll = () => {
  filteredApps.value.forEach(app => {
    if (props.filterMode === 'blacklist') {
      app.isExcluded = false
    } else {
      app.isIncluded = false
    }
  })
}

const addCustomPattern = () => {
  if (!customPattern.value.trim()) return
  
  const pattern = customPattern.value.trim()
  const app: App = {
    name: pattern,
    path: useRegex.value ? 'Regex Pattern' : 'Wildcard Pattern',
    icon: '🔍',
    isRunning: false,
    copyCount: 0,
    lastUsed: Date.now(),
    isExcluded: props.filterMode === 'blacklist',
    isIncluded: props.filterMode !== 'blacklist'
  }
  
  apps.value.unshift(app)
  customPattern.value = ''
  showPatternInput.value = false
}

const saveChanges = () => {
  const excluded = apps.value.filter(app => app.isExcluded).map(app => app.name)
  const included = apps.value.filter(app => app.isIncluded).map(app => app.name)
  emit('save', excluded, included)
  emit('close')
}

const formatLastUsed = (timestamp: number) => {
  const diff = Date.now() - timestamp
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}
</script>

<template>
  <div class="modal modal-open">
    <div class="modal-box max-w-4xl h-[80vh] flex flex-col p-0">
      <!-- Header -->
      <div class="p-6 border-b border-base-300">
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-2xl font-bold">Manage Applications</h2>
            <p class="text-sm text-base-content/60">
              {{ filterMode === 'blacklist' ? 'Exclude apps from monitoring' : 'Include apps for monitoring' }}
            </p>
          </div>
          <button @click="$emit('close')" class="btn btn-ghost btn-circle">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Search and Pattern Input -->
        <div class="space-y-2">
          <div class="flex gap-2">
            <label class="input input-bordered flex items-center gap-2 flex-1">
              <svg class="w-4 h-4 opacity-70" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
              </svg>
              <input 
                v-model="searchQuery"
                type="text" 
                placeholder="Search applications..." 
                class="grow"
              />
            </label>
            <button @click="showPatternInput = !showPatternInput" class="btn btn-sm btn-primary">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Pattern
            </button>
            <button @click="selectAll" class="btn btn-sm">Select All</button>
            <button @click="deselectAll" class="btn btn-sm btn-ghost">Deselect All</button>
          </div>
          
          <!-- Custom Pattern Input -->
          <div v-if="showPatternInput" class="card bg-base-200 p-4">
            <div class="flex gap-2 items-end">
              <div class="flex-1">
                <label class="label">
                  <span class="label-text font-medium">Custom Pattern</span>
                </label>
                <input 
                  v-model="customPattern"
                  type="text" 
                  :placeholder="useRegex ? 'e.g., /chrome|firefox/i' : 'e.g., Visual* or *Code*'"
                  class="input input-bordered w-full"
                  @keyup.enter="addCustomPattern"
                />
                <label class="label">
                  <span class="label-text-alt">
                    {{ useRegex ? 'Regex: /pattern/flags' : 'Wildcards: * matches any characters' }}
                  </span>
                </label>
              </div>
              <div class="form-control">
                <label class="label cursor-pointer gap-2">
                  <span class="label-text">Regex</span>
                  <input type="checkbox" v-model="useRegex" class="checkbox checkbox-sm" />
                </label>
              </div>
              <button @click="addCustomPattern" class="btn btn-primary">Add Pattern</button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs tabs-boxed mx-6 mt-4">
        <a 
          @click="activeTab = 'running'" 
          :class="['tab', { 'tab-active': activeTab === 'running' }]"
        >
          Running Apps ({{ runningAppsCount }})
        </a>
        <a 
          @click="activeTab = 'all'" 
          :class="['tab', { 'tab-active': activeTab === 'all' }]"
        >
          All Apps ({{ apps.length }})
        </a>
      </div>

      <!-- Info Alert -->
      <div class="mx-6 mt-4">
        <div class="alert alert-info">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span class="text-sm">
            <strong v-if="filterMode === 'blacklist'">Blacklist Mode:</strong>
            <strong v-else>Whitelist Mode:</strong>
            {{ filterMode === 'blacklist' 
              ? 'GoBoard will capture from all apps except the ones you select below.' 
              : 'GoBoard will only capture from the apps you select below.' 
            }}
          </span>
        </div>
      </div>

      <!-- Apps List -->
      <div class="flex-1 overflow-y-auto px-6 py-4">
        <div v-if="loading" class="flex items-center justify-center h-full">
          <span class="loading loading-spinner loading-lg"></span>
        </div>

        <div v-else-if="filteredApps.length === 0" class="flex flex-col items-center justify-center h-full text-center">
          <p class="text-base-content/60">No applications found</p>
        </div>

        <div v-else class="space-y-2">
          <div 
            v-for="app in filteredApps" 
            :key="app.name"
            @click="toggleApp(app)"
            class="card bg-base-200 hover:bg-base-300 cursor-pointer transition-colors"
          >
            <div class="card-body p-4">
              <div class="flex items-center gap-4">
                <input 
                  type="checkbox"
                  :checked="filterMode === 'blacklist' ? app.isExcluded : app.isIncluded"
                  class="checkbox checkbox-primary"
                  @click.stop="toggleApp(app)"
                />
                
                <div class="text-3xl">{{ app.icon }}</div>
                
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <h3 class="font-medium">{{ app.name }}</h3>
                    <span v-if="app.isRunning" class="badge badge-success badge-sm gap-1">
                      <span class="w-2 h-2 bg-success rounded-full"></span>
                      Running
                    </span>
                  </div>
                  <p class="text-xs text-base-content/60 truncate">{{ app.path }}</p>
                </div>
                
                <div class="text-right">
                  <div class="stats stats-horizontal shadow-sm">
                    <div class="stat p-2">
                      <div class="stat-title text-xs">Copies</div>
                      <div class="stat-value text-sm">{{ app.copyCount }}</div>
                    </div>
                    <div class="stat p-2">
                      <div class="stat-title text-xs">Last Used</div>
                      <div class="stat-value text-sm">{{ formatLastUsed(app.lastUsed || 0) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="p-6 border-t border-base-300">
        <div class="flex items-center justify-between">
          <div class="text-sm text-base-content/60">
            Selected: <strong>{{ selectedCount }}</strong> applications
          </div>
          <div class="flex gap-2">
            <button @click="$emit('close')" class="btn btn-ghost">Cancel</button>
            <button @click="saveChanges" class="btn btn-primary">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
    <div class="modal-backdrop bg-black/50" @click="$emit('close')"></div>
  </div>
</template>
