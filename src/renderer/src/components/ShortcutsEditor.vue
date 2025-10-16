<script setup lang="ts">
import { ref, computed, onMounted, type Ref, type ComputedRef } from 'vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Keyboard, RotateCcw, AlertCircle, CheckCircle2, Edit2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Shortcut {
  id: string
  name: string
  description: string
  default: string
  current: string
  category: string
  enabled: boolean
}

const shortcuts: Ref<Shortcut[]> = ref([])
const isLoading: Ref<boolean> = ref(false)
const editingId: Ref<string | null> = ref(null)
const recordingId: Ref<string | null> = ref(null)
const recordedKeys: Ref<string[]> = ref([])
const conflicts: Ref<Record<string, string[]>> = ref({})
const searchQuery: Ref<string> = ref('')
const selectedCategory: Ref<string> = ref('all')

const categories = ['all', 'navigation', 'clipboard', 'organization', 'advanced']

const categoryLabels: Record<string, string> = {
  'navigation': '🧭 Navigation',
  'clipboard': '📋 Clipboard',
  'organization': '🏷️ Organization',
  'advanced': '⚡ Advanced'
}

const filteredShortcuts: ComputedRef<Shortcut[]> = computed(() => {
  return shortcuts.value.filter(s => {
    const matchesCategory = selectedCategory.value === 'all' || s.category === selectedCategory.value
    const matchesSearch = s.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
                         s.description.toLowerCase().includes(searchQuery.value.toLowerCase())
    return matchesCategory && matchesSearch
  })
})

const groupedShortcuts: ComputedRef<Record<string, Shortcut[]>> = computed(() => {
  const grouped: Record<string, Shortcut[]> = {}
  filteredShortcuts.value.forEach(s => {
    if (!grouped[s.category]) grouped[s.category] = []
    grouped[s.category].push(s)
  })
  return grouped
})

const hasConflict = (id: string): boolean => {
  return Object.keys(conflicts.value).includes(id)
}

const getConflictingShortcuts = (id: string): string[] => {
  return conflicts.value[id] || []
}

const loadShortcuts = async (): Promise<void> => {
  isLoading.value = true
  try {
    shortcuts.value = await window.api.getShortcuts()
    conflicts.value = await window.api.findShortcutConflicts()
  } catch (error) {
    console.error('Error loading shortcuts:', error)
  } finally {
    isLoading.value = false
  }
}

const startRecording = (id: string): void => {
  recordingId.value = id
  recordedKeys.value = []
  
  const handleKeyDown = (e: KeyboardEvent) => {
    e.preventDefault()
    
    const keys: string[] = []
    if (e.ctrlKey || e.metaKey) keys.push('CommandOrControl')
    if (e.shiftKey) keys.push('Shift')
    if (e.altKey) keys.push('Alt')
    
    // Get the key
    if (e.key.length === 1) {
      keys.push(e.key.toUpperCase())
    } else if (e.key === 'Control' || e.key === 'Shift' || e.key === 'Alt') {
      return // Skip modifier-only keys
    } else if (e.key === 'Enter') {
      keys.push('Enter')
    } else if (e.key === 'Escape') {
      stopRecording()
      return
    } else if (e.key === ' ') {
      keys.push('Space')
    } else if (e.key.startsWith('Arrow')) {
      keys.push(e.key.replace('Arrow', ''))
    } else if (e.key.startsWith('F') && /^F\d+$/.test(e.key)) {
      keys.push(e.key)
    } else if (e.key === 'Delete' || e.key === 'Backspace' || e.key === 'Tab') {
      keys.push(e.key)
    }
    
    recordedKeys.value = keys
    
    if (keys.length > 0) {
      setTimeout(() => confirmRecording(), 500)
    }
  }
  
  document.addEventListener('keydown', handleKeyDown, true)
}

const stopRecording = (): void => {
  recordingId.value = null
  recordedKeys.value = []
}

const confirmRecording = async (): Promise<void> => {
  if (!recordingId.value || recordedKeys.value.length === 0) return
  
  const binding = recordedKeys.value.join('+')
  await updateShortcut(recordingId.value, binding)
  stopRecording()
}

const updateShortcut = async (id: string, binding: string): Promise<void> => {
  try {
    const isValid = await window.api.validateBinding(binding)
    if (!isValid) {
      toast.error('Invalid key binding format')
      return
    }
    
    const hasConflict = await window.api.checkShortcutConflict(binding, id)
    if (hasConflict) {
      toast.error('This shortcut is already in use')
      return
    }
    
    const success = await window.api.updateShortcut(id, binding)
    if (success) {
      toast.success('Shortcut updated')
      await loadShortcuts()
      editingId.value = null
    }
  } catch (error) {
    console.error('Error updating shortcut:', error)
    toast.error('Failed to update shortcut')
  }
}

const resetShortcut = async (id: string): Promise<void> => {
  try {
    const success = await window.api.resetShortcut(id)
    if (success) {
      await loadShortcuts()
    }
  } catch (error) {
    console.error('Error resetting shortcut:', error)
  }
}

const resetAllShortcuts = async (): Promise<void> => {
  try {
    const success = await window.api.resetAllShortcuts()
    if (success) {
      await loadShortcuts()
    }
  } catch (error) {
    console.error('Error resetting shortcuts:', error)
  }
}

const toggleShortcut = async (id: string, enabled: boolean): Promise<void> => {
  try {
    await window.api.setShortcutEnabled(id, enabled)
    await loadShortcuts()
  } catch (error) {
    console.error('Error toggling shortcut:', error)
  }
}

onMounted(() => {
  loadShortcuts()
})
</script>

<template>
  <div class="flex flex-col h-full gap-4">
    <!-- Header -->
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold flex items-center gap-2">
          <Keyboard class="w-5 h-5" />
          Keyboard Shortcuts
        </h3>
        <AlertDialog>
          <AlertDialogTrigger as-child>
            <Button variant="outline" size="sm">
              <RotateCcw class="w-4 h-4 mr-2" />
              Reset All
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Reset All Shortcuts?</AlertDialogTitle>
              <AlertDialogDescription>
                This will restore all shortcuts to their default values. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction @click="resetAllShortcuts">Reset All</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <!-- Search and Category Filter -->
      <div class="flex gap-2">
        <Input
          v-model="searchQuery"
          placeholder="Search shortcuts..."
          class="flex-1"
        />
        <select v-model="selectedCategory" class="px-3 py-2 border border-border rounded-md bg-background">
          <option v-for="cat in categories" :key="cat" :value="cat">
            {{ categoryLabels[cat] || cat }}
          </option>
        </select>
      </div>
    </div>

    <!-- Shortcuts List -->
    <ScrollArea class="flex-1">
      <div v-if="isLoading" class="flex items-center justify-center h-40">
        <div class="text-muted-foreground">Loading shortcuts...</div>
      </div>

      <div v-else-if="filteredShortcuts.length === 0" class="flex items-center justify-center h-40">
        <div class="text-sm text-muted-foreground">No shortcuts found</div>
      </div>

      <div v-else class="space-y-6 pr-4">
        <div v-for="(items, category) in groupedShortcuts" :key="category" class="space-y-3">
          <h4 class="text-sm font-semibold text-muted-foreground">
            {{ categoryLabels[category] }}
          </h4>

          <div class="space-y-2">
            <Card
              v-for="shortcut in items"
              :key="shortcut.id"
              class="p-4 space-y-3"
              :class="{ 'border-amber-500': hasConflict(shortcut.id) }"
            >
              <!-- Title and Enabled Toggle -->
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <p class="font-medium text-sm">{{ shortcut.name }}</p>
                  <p class="text-xs text-muted-foreground">{{ shortcut.description }}</p>
                </div>
                <Checkbox
                  :checked="shortcut.enabled"
                  @update:checked="(checked) => toggleShortcut(shortcut.id, checked as boolean)"
                />
              </div>

              <!-- Conflict Warning -->
              <div
                v-if="hasConflict(shortcut.id)"
                class="flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950 rounded-md"
              >
                <AlertCircle class="w-4 h-4 text-amber-600" />
                <p class="text-xs text-amber-700 dark:text-amber-300">
                  Conflict with: {{ getConflictingShortcuts(shortcut.id).join(', ') }}
                </p>
              </div>

              <!-- Binding Editor -->
              <div class="flex gap-2 items-center">
                <div v-if="recordingId === shortcut.id" class="flex-1 px-3 py-2 border border-red-500 rounded bg-red-50 dark:bg-red-950">
                  <p class="text-sm text-red-700 dark:text-red-300">
                    {{ recordedKeys.length > 0 ? recordedKeys.join('+') : 'Press keys...' }}
                  </p>
                </div>
                <div
                  v-else-if="editingId === shortcut.id"
                  class="flex-1 flex gap-2"
                >
                  <Input
                    :value="shortcut.current"
                    placeholder="e.g., CommandOrControl+Shift+V"
                    @keyup.enter="updateShortcut(shortcut.id, ($event.target as HTMLInputElement).value)"
                    @keyup.escape="editingId = null"
                  />
                  <Button
                    size="sm"
                    @click="updateShortcut(shortcut.id, (document.querySelector('input') as HTMLInputElement)?.value || '')"
                  >
                    Save
                  </Button>
                  <Button size="sm" variant="outline" @click="editingId = null">
                    Cancel
                  </Button>
                </div>
                <Badge
                  v-else
                  class="flex-1 justify-center px-3 py-2 font-mono text-sm cursor-pointer hover:bg-accent"
                  @click="editingId = shortcut.id"
                >
                  {{ shortcut.current }}
                </Badge>

                <!-- Action Buttons -->
                <Button
                  v-if="recordingId !== shortcut.id"
                  size="sm"
                  variant="outline"
                  @click="startRecording(shortcut.id)"
                  title="Record shortcut keys"
                >
                  <Edit2 class="w-4 h-4" />
                </Button>
                <Button
                  v-else
                  size="sm"
                  variant="outline"
                  @click="stopRecording"
                  title="Cancel recording"
                >
                  ✕
                </Button>

                <Button
                  v-if="shortcut.current !== shortcut.default"
                  size="sm"
                  variant="ghost"
                  @click="resetShortcut(shortcut.id)"
                  title="Reset to default"
                >
                  <RotateCcw class="w-4 h-4" />
                </Button>
              </div>

              <!-- Default Binding -->
              <p v-if="shortcut.current !== shortcut.default" class="text-xs text-muted-foreground">
                Default: <span class="font-mono">{{ shortcut.default }}</span>
              </p>
            </Card>
          </div>
        </div>
      </div>
    </ScrollArea>
  </div>
</template>
