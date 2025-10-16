<script setup lang="ts">
import { ref, computed, onMounted, type Ref, type ComputedRef } from 'vue'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Info, Search, Plus } from 'lucide-vue-next'
import type { DiscoveredApp } from '../../../preload/index.d'

interface App extends DiscoveredApp {
  isExcluded: boolean
  isIncluded: boolean
}

type FilterMode = 'blacklist' | 'whitelist' | 'smart'
type TabValue = 'running' | 'all'

const emit = defineEmits<{
  close: []
  save: [excludedApps: string[], includedApps: string[]]
}>()

const props = defineProps<{
  filterMode: FilterMode
  excludedApps: string[]
  includedApps: string[]
  useRegexPatterns?: boolean
}>()

const searchQuery: Ref<string> = ref('')
const apps: Ref<App[]> = ref([])
const loading: Ref<boolean> = ref(false)
const activeTab: Ref<TabValue> = ref('running')
const customPattern: Ref<string> = ref('')
const showPatternInput: Ref<boolean> = ref(false)
const useRegex: Ref<boolean> = ref(props.useRegexPatterns || false)

const filteredApps: ComputedRef<App[]> = computed(() => {
  const query: string = searchQuery.value.toLowerCase()
  let filtered: App[] = apps.value.filter((app: App) => 
    app.name.toLowerCase().includes(query) ||
    (app.path && app.path.toLowerCase().includes(query))
  )
  
  if (activeTab.value === 'running') {
    filtered = filtered.filter((app: App) => app.isRunning)
  }
  
  return filtered
})

const runningAppsCount: ComputedRef<number> = computed(() => 
  apps.value.filter((app: App) => app.isRunning).length
)

const selectedCount: ComputedRef<number> = computed(() => {
  if (props.filterMode === 'blacklist') {
    return apps.value.filter((app: App) => app.isExcluded).length
  } else {
    return apps.value.filter((app: App) => app.isIncluded).length
  }
})

onMounted(async () => {
  await loadApps()
})

const loadApps = async (): Promise<void> => {
  loading.value = true
  try {
    // Try to get real running apps from native discovery
    const discovered: DiscoveredApp[] = await window.api.discoverRunningApps()
    
    if (discovered && discovered.length > 0) {
      apps.value = discovered.map((app: DiscoveredApp): App => ({
        ...app,
        copyCount: app.copyCount || 0,
        lastUsed: app.lastUsed || Date.now(),
        isExcluded: props.excludedApps.includes(app.name),
        isIncluded: props.includedApps.includes(app.name)
      }))
    } else {
      // Fallback to mock data if native discovery fails
      apps.value = []
    }
  } catch (error: unknown) {
    console.error('Failed to load apps:', error)
  } finally {
    loading.value = false
  }
}

const toggleApp = (app: App): void => {
  if (props.filterMode === 'blacklist') {
    app.isExcluded = !app.isExcluded
  } else {
    app.isIncluded = !app.isIncluded
  }
}

const selectAll = (): void => {
  filteredApps.value.forEach((app: App) => {
    if (props.filterMode === 'blacklist') {
      app.isExcluded = true
    } else {
      app.isIncluded = true
    }
  })
}

const deselectAll = (): void => {
  filteredApps.value.forEach((app: App) => {
    if (props.filterMode === 'blacklist') {
      app.isExcluded = false
    } else {
      app.isIncluded = false
    }
  })
}

const addCustomPattern = (): void => {
  if (!customPattern.value.trim()) return
  
  const pattern: string = customPattern.value.trim()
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

const saveChanges = (): void => {
  const excluded: string[] = apps.value.filter((app: App) => app.isExcluded).map((app: App) => app.name)
  const included: string[] = apps.value.filter((app: App) => app.isIncluded).map((app: App) => app.name)
  emit('save', excluded, included)
  emit('close')
}

const formatLastUsed = (timestamp: number): string => {
  const diff: number = Date.now() - timestamp
  const minutes: number = Math.floor(diff / 60000)
  const hours: number = Math.floor(diff / 3600000)
  const days: number = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}
</script>

<template>
  <Dialog :open="true" @update:open="(open) => !open && $emit('close')">
    <DialogContent class="max-w-4xl h-[80vh] flex flex-col p-0 gap-0">
      <!-- Header -->
      <DialogHeader class="p-6 border-b">
        <DialogTitle>Manage Applications</DialogTitle>
        <DialogDescription>
          {{ filterMode === 'blacklist' ? 'Exclude apps from monitoring' : 'Include apps for monitoring' }}
        </DialogDescription>
      </DialogHeader>

      <div class="p-6 pb-4 border-b">

        <!-- Search and Pattern Input -->
        <div class="space-y-3">
          <div class="flex gap-2">
            <div class="relative flex-1">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                v-model="searchQuery"
                type="text" 
                placeholder="Search applications..." 
                class="pl-9"
              />
            </div>
            <Button @click="showPatternInput = !showPatternInput" size="sm" variant="secondary">
              <Plus class="h-4 w-4 mr-1" />
              Pattern
            </Button>
            <Button @click="selectAll" size="sm" variant="outline">Select All</Button>
            <Button @click="deselectAll" size="sm" variant="ghost">Deselect All</Button>
          </div>
          
          <!-- Custom Pattern Input -->
          <Card v-if="showPatternInput" class="bg-muted/50">
            <CardContent class="pt-6">
              <div class="flex gap-3 items-end">
                <div class="flex-1 space-y-2">
                  <Label for="pattern">Custom Pattern</Label>
                  <Input 
                    id="pattern"
                    v-model="customPattern"
                    type="text" 
                    :placeholder="useRegex ? 'e.g., /chrome|firefox/i' : 'e.g., Visual* or *Code*'"
                    @keyup.enter="addCustomPattern"
                  />
                  <p class="text-xs text-muted-foreground">
                    {{ useRegex ? 'Regex: /pattern/flags' : 'Wildcards: * matches any characters' }}
                  </p>
                </div>
                <div class="flex items-center space-x-2">
                  <Checkbox id="regex" v-model:checked="useRegex" />
                  <Label for="regex" class="cursor-pointer">Regex</Label>
                </div>
                <Button @click="addCustomPattern">Add Pattern</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <!-- Tabs -->
      <Tabs v-model="activeTab" class="mx-6 mt-4">
        <TabsList class="grid w-full grid-cols-2">
          <TabsTrigger value="running">
            Running Apps ({{ runningAppsCount }})
          </TabsTrigger>
          <TabsTrigger value="all">
            All Apps ({{ apps.length }})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <!-- Info Alert -->
      <Alert class="mx-6 mt-4">
        <Info class="h-4 w-4" />
        <AlertTitle>
          {{ filterMode === 'blacklist' ? 'Blacklist Mode' : 'Whitelist Mode' }}
        </AlertTitle>
        <AlertDescription>
          {{ filterMode === 'blacklist' 
            ? 'GoBoard will capture from all apps except the ones you select below.' 
            : 'GoBoard will only capture from the apps you select below.' 
          }}
        </AlertDescription>
      </Alert>

      <!-- Apps List -->
      <div class="flex-1 overflow-y-auto px-6 py-4">
        <div v-if="loading" class="flex items-center justify-center h-full">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>

        <div v-else-if="filteredApps.length === 0" class="flex flex-col items-center justify-center h-full text-center">
          <p class="text-muted-foreground">No applications found</p>
        </div>

        <div v-else class="space-y-2">
          <Card 
            v-for="app in filteredApps" 
            :key="app.name"
            @click="toggleApp(app)"
            class="cursor-pointer hover:bg-accent transition-colors"
          >
            <CardContent class="p-4">
              <div class="flex items-center gap-4">
                <Checkbox
                  :checked="filterMode === 'blacklist' ? app.isExcluded : app.isIncluded"
                  @click.stop="toggleApp(app)"
                />
                
                <div class="text-3xl">{{ app.icon }}</div>
                
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2">
                    <h3 class="font-medium">{{ app.name }}</h3>
                    <Badge v-if="app.isRunning" variant="default" class="gap-1">
                      <span class="w-2 h-2 bg-green-500 rounded-full"></span>
                      Running
                    </Badge>
                  </div>
                  <p class="text-xs text-muted-foreground truncate">{{ app.path }}</p>
                </div>
                
                <div class="text-right space-y-1">
                  <div class="flex gap-4">
                    <div>
                      <div class="text-xs text-muted-foreground">Copies</div>
                      <div class="text-sm font-semibold">{{ app.copyCount }}</div>
                    </div>
                    <div>
                      <div class="text-xs text-muted-foreground">Last Used</div>
                      <div class="text-sm font-semibold">{{ formatLastUsed(app.lastUsed || 0) }}</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <!-- Footer -->
      <DialogFooter class="p-6 border-t">
        <div class="flex items-center justify-between w-full">
          <div class="text-sm text-muted-foreground">
            Selected: <strong class="text-foreground">{{ selectedCount }}</strong> applications
          </div>
          <div class="flex gap-2">
            <Button variant="ghost" @click="$emit('close')">Cancel</Button>
            <Button @click="saveChanges">Save Changes</Button>
          </div>
        </div>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
