<script setup lang="ts">
import { ref, computed, onMounted, watch, type Ref, type ComputedRef } from 'vue'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { 
  Heart, Search, Trash2, Copy, FileText, Image as ImageIcon, 
  Link as LinkIcon, Palette, Mail, Merge, Split, X, Star, Filter
} from 'lucide-vue-next'
import MergeItemsDialog from './MergeItemsDialog.vue'
import SplitItemsDialog from './SplitItemsDialog.vue'
import ClipboardListSkeleton from './ClipboardListSkeleton.vue'
import type { ClipboardEntry } from '../../../preload/index.d'
import { toast } from 'vue-sonner'
import { cn } from '@/lib/utils'

interface Props {
  selectedEntries: ClipboardEntry[]
  reloadTrigger: number
}

interface Emits {
  (e: 'select-entry', entry: ClipboardEntry, event?: MouseEvent): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const entries: Ref<ClipboardEntry[]> = ref([])
const searchQuery: Ref<string> = ref('')
const selectedType: Ref<string> = ref('all')
const sortBy: Ref<'recent' | 'copies' | 'size'> = ref('recent')
const showFavoritesOnly: Ref<boolean> = ref(false)
const isLoading: Ref<boolean> = ref(false)
const multiSelectMode: Ref<boolean> = ref(false)
const showMergeDialog: Ref<boolean> = ref(false)
const showSplitDialog: Ref<boolean> = ref(false)
const itemToSplit: Ref<ClipboardEntry | null> = ref(null)
const showDeleteConfirm: Ref<boolean> = ref(false)
const entryToDelete: Ref<ClipboardEntry | null> = ref(null)
const showBatchDeleteConfirm: Ref<boolean> = ref(false)
const filteredEntries: ComputedRef<ClipboardEntry[]> = computed(() => {
  let results = [...entries.value]

  // Sort (entries are already filtered by the API calls)
  if (sortBy.value === 'copies') {
    results.sort((a, b) => (b.copyCount || 0) - (a.copyCount || 0))
  } else if (sortBy.value === 'size') {
    results.sort((a, b) => b.size - a.size)
  } else {
    results.sort((a, b) => b.timestamp - a.timestamp)
  }

  return results
})

// Watch sortBy to trigger re-computation (no need to reload from API)
watch(sortBy, () => {
  // Computed will automatically update
})

const contentTypeIcon = (type: string): typeof FileText => {
  const icons: Record<string, typeof FileText> = {
    'text': FileText,
    'image': ImageIcon,
    'file': FileText,
    'link': LinkIcon,
    'color': Palette,
    'email': Mail,
    'rtf': FileText,
    'html': FileText
  }
  return icons[type] || FileText
}

const getContentPreview = (entry: ClipboardEntry): string => {
  if (entry.customTitle) return entry.customTitle
  if (entry.contentType === 'image') return '[Image]'
  if (entry.contentType === 'file') return '[File]'
  if (entry.contentType === 'link') return '[Link]'
  if (entry.contentType === 'color') return entry.content.substring(0, 50)
  
  const preview = entry.content.substring(0, 100).replace(/\n/g, ' ↵ ')
  return preview.length < 100 ? preview : preview.substring(0, 97) + '...'
}


const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)

  if (diffInSeconds < 60) return 'now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  return date.toLocaleDateString()
}

const loadEntries = async (): Promise<void> => {
  isLoading.value = true
  try {
    let data: ClipboardEntry[]
    
    // If favorites only, load favorites
    if (showFavoritesOnly.value) {
      data = await window.api.getFavorites()
    }
    // If there's a search query, use search API
    else if (searchQuery.value && searchQuery.value.trim()) {
      data = await window.api.searchEntries(searchQuery.value, 100)
    }
    // If filtering by type (not all), use type filter API
    else if (selectedType.value && selectedType.value !== 'all') {
      data = await window.api.getEntriesByType(selectedType.value, 100)
    }
    // Otherwise load all entries
    else {
      data = await window.api.getEntries(100)
    }
    
    entries.value = data
  } catch (error) {
    console.error('Error loading entries:', error)
    toast.error('Failed to load entries')
  } finally {
    isLoading.value = false
  }
}

const handleEntryClick = (entry: ClipboardEntry, event: MouseEvent): void => {
  if (event.ctrlKey || event.metaKey) {
    emit('select-entry', entry, event)
    multiSelectMode.value = true
  } else {
    emit('select-entry', entry)
    multiSelectMode.value = false
  }
}

const handleDeleteEntry = async (entry: ClipboardEntry, event: MouseEvent): Promise<void> => {
  event.stopPropagation()
  entryToDelete.value = entry
  showDeleteConfirm.value = true
}

const confirmDeleteEntry = async (): Promise<void> => {
  if (!entryToDelete.value) return
  try {
    await window.api.deleteEntry(entryToDelete.value.id)
    toast.success('Item deleted')
    await loadEntries()
  } catch (error) {
    console.error('Failed to delete item:', error)
    toast.error('Failed to delete item')
  } finally {
    showDeleteConfirm.value = false
    entryToDelete.value = null
  }
}

const handleCopyEntry = async (entry: ClipboardEntry, event: MouseEvent): Promise<void> => {
  event.stopPropagation()
  try {
    await window.api.copyToClipboard(entry.content)
    toast.success('Copied to clipboard')
  } catch (error) {
    console.error('Failed to copy:', error)
    toast.error('Failed to copy')
  }
}

const handleToggleFavorite = async (entry: ClipboardEntry, event: MouseEvent): Promise<void> => {
  event.stopPropagation()
  try {
    await window.api.toggleFavorite(entry.id)
    // Update local state immediately for fast UI response
    const entryIndex = entries.value.findIndex(e => e.id === entry.id)
    if (entryIndex !== -1) {
      entries.value[entryIndex].isFavorite = entries.value[entryIndex].isFavorite === 1 ? 0 : 1
    }
    toast.success(entry.isFavorite ? 'Removed from favorites' : 'Added to favorites')
  } catch (error) {
    console.error('Failed to toggle favorite:', error)
    toast.error('Failed to update favorite')
  }
}

const openMergeDialog = (): void => {
  if (props.selectedEntries.length < 2) {
    toast.error('Please select at least 2 items to merge')
    return
  }
  
  // Filter to only text items
  const textItems = props.selectedEntries.filter(e => e.contentType === 'text')
  if (textItems.length < 2) {
    toast.error('Please select at least 2 text items to merge')
    return
  }
  
  showMergeDialog.value = true
}

const openSplitDialog = (entry?: ClipboardEntry): void => {
  const targetEntry = entry || (props.selectedEntries.length === 1 ? props.selectedEntries[0] : null)
  
  if (!targetEntry) {
    toast.error('Please select a single item to split')
    return
  }
  
  if (targetEntry.contentType !== 'text') {
    toast.error('Only text items can be split')
    return
  }
  
  itemToSplit.value = targetEntry
  showSplitDialog.value = true
}

const handleBatchDelete = (): void => {
  if (props.selectedEntries.length === 0) return
  showBatchDeleteConfirm.value = true
}

const confirmBatchDelete = async (): Promise<void> => {
  try {
    const ids = props.selectedEntries.map(e => e.id).filter((id): id is number => id !== undefined)
    await window.api.deleteEntries(ids)
    toast.success(`${ids.length} items deleted`)
    await loadEntries()
  } catch (error) {
    console.error('Failed to delete items:', error)
    toast.error('Failed to delete items')
  } finally {
    showBatchDeleteConfirm.value = false
  }
}

const handleBatchFavorite = async (add: boolean): Promise<void> => {
  if (props.selectedEntries.length === 0) return
  
  try {
    // Process all favorites in parallel for better performance
    const promises = props.selectedEntries
      .filter(entry => entry.id && entry.isFavorite !== (add ? 1 : 0))
      .map(entry => window.api.toggleFavorite(entry.id))
    
    await Promise.all(promises)
    toast.success(`${promises.length} items ${add ? 'added to' : 'removed from'} favorites`)
    await loadEntries()
  } catch (error) {
    console.error('Failed to update favorites:', error)
    toast.error('Failed to update favorites')
  }
}

const clearSelection = (): void => {
  multiSelectMode.value = false
}

const selectedTextItems: ComputedRef<ClipboardEntry[]> = computed(() => {
  return props.selectedEntries.filter(e => e.contentType === 'text')
})

onMounted(() => {
  loadEntries()
  
  // Listen for new clipboard entries in real-time for instant UI updates
  window.api.onNewEntry((newEntry: ClipboardEntry) => {
    // Add new entry to the top of the list for instant UI update
    entries.value.unshift(newEntry)
    // Keep only the latest 100 entries in memory for performance
    if (entries.value.length > 100) {
      entries.value.pop()
    }
  })
})

watch(() => props.reloadTrigger, () => {
  loadEntries()
})

// Watch search query and reload when it changes (with debounce)
let searchTimeout: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, () => {
  if (searchTimeout) {
    clearTimeout(searchTimeout)
  }
  searchTimeout = setTimeout(() => {
    loadEntries()
  }, 300) // 300ms debounce
})

// Watch selectedType and reload
watch(selectedType, () => {
  loadEntries()
})

// Watch showFavoritesOnly and reload
watch(showFavoritesOnly, () => {
  loadEntries()
})
</script>

<template>
  <div class="clipboard-list flex flex-col h-full bg-background border-r border-border">
    <!-- Batch Actions Toolbar -->
    <div 
      v-if="selectedEntries.length > 0"
      class="flex items-center gap-2 px-4 py-3 bg-primary/10 border-b border-primary"
    >
      <Badge variant="default" class="font-semibold">
        {{ selectedEntries.length }} selected
      </Badge>
      
      <div class="flex gap-1 flex-1">
        <Button
          v-if="selectedTextItems.length >= 2"
          variant="ghost"
          size="sm"
          @click="openMergeDialog"
        >
          <Merge class="w-4 h-4 mr-2" />
          Merge
        </Button>
        
        <Button
          v-if="selectedEntries.length === 1 && selectedEntries[0].contentType === 'text'"
          variant="ghost"
          size="sm"
          @click="openSplitDialog()"
        >
          <Split class="w-4 h-4 mr-2" />
          Split
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          @click="handleBatchFavorite(true)"
        >
          <Heart class="w-4 h-4 mr-2" />
          Favorite
        </Button>
        
        <Button
          variant="ghost"
          size="sm"
          @click="handleBatchDelete"
        >
          <Trash2 class="w-4 h-4 mr-2 text-destructive" />
          Delete
        </Button>
      </div>
      
      <Button
        variant="ghost"
        size="icon"
        @click="clearSelection"
      >
        <X class="w-4 h-4" />
      </Button>
    </div>
    
    <!-- Unified Search and Filter Bar -->
    <div class="flex flex-col gap-3 p-3 border-b border-border bg-card/50 backdrop-blur-sm">
      <!-- Search Bar with Favorites Toggle -->
      <div class="flex gap-2">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            v-model="searchQuery"
            placeholder="Search clipboard..."
            class="pl-10 pr-4 h-9"
          />
        </div>
        <Button 
          size="sm"
          :variant="showFavoritesOnly ? 'default' : 'outline'"
          @click="showFavoritesOnly = !showFavoritesOnly"
          class="px-3"
        >
          <Star :class="cn('h-4 w-4', showFavoritesOnly && 'fill-current')" />
        </Button>
      </div>

      <!-- Quick Filters & Sort -->
      <div class="flex gap-2 items-center justify-between">
        <Tabs v-model="selectedType" class="flex-1">
          <TabsList class="h-8 p-0.5">
            <TabsTrigger value="all" class="text-xs px-2 h-7">All</TabsTrigger>
            <TabsTrigger value="text" class="text-xs px-2 h-7">Text</TabsTrigger>
            <TabsTrigger value="image" class="text-xs px-2 h-7">Images</TabsTrigger>
            <TabsTrigger value="link" class="text-xs px-2 h-7">Links</TabsTrigger>
          </TabsList>
        </Tabs>
        
        <Select v-model="sortBy">
          <SelectTrigger class="w-32 h-8 text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Recent</SelectItem>
            <SelectItem value="copies">Most Used</SelectItem>
            <SelectItem value="size">Largest</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <!-- Result Count -->
      <div class="text-xs text-muted-foreground flex items-center justify-between">
        <span>{{ filteredEntries.length }} of {{ entries.length }} items</span>
        <span v-if="showFavoritesOnly" class="text-amber-600 dark:text-amber-400">★ Favorites only</span>
      </div>
    </div>

    <!-- Entries List -->
    <ScrollArea class="flex-1">
      <ClipboardListSkeleton v-if="isLoading" :count="8" />

      <div v-else-if="filteredEntries.length === 0" class="flex flex-col items-center justify-center h-40 gap-2">
        <Search class="w-8 h-8 text-muted-foreground opacity-50" />
        <p class="text-sm text-muted-foreground">No items found</p>
      </div>

      <div v-else class="divide-y divide-border">
        <div
          v-for="entry in filteredEntries"
          :key="entry.id"
          :class="[
            'flex items-center gap-3 p-3 hover:bg-accent cursor-pointer transition-colors border-l-2 border-transparent',
            selectedEntries.some(e => e.id === entry.id) ? 'bg-accent border-l-primary' : ''
          ]"
          @click="handleEntryClick(entry, $event)"
        >
          <!-- Checkbox for multi-select -->
          <Checkbox
            :checked="selectedEntries.some(e => e.id === entry.id)"
            @click.stop
          />

          <!-- Content Icon -->
          <div class="flex-shrink-0">
            <component
              :is="contentTypeIcon(entry.contentType)"
              class="w-5 h-5 text-muted-foreground"
            />
          </div>

          <!-- Content Preview -->
          <div class="flex-1 min-w-0">
            <div class="text-sm font-medium truncate">
              {{ getContentPreview(entry) }}
            </div>
            <div class="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{{ entry.sourceApp }}</span>
              <span v-if="entry.copyCount > 1" class="font-semibold">{{ entry.copyCount }}x</span>
              <span class="ml-auto">{{ formatTimestamp(entry.timestamp) }}</span>
            </div>
          </div>

          <!-- Favorite Badge -->
          <Heart
            v-if="entry.isFavorite"
            class="w-4 h-4 fill-red-500 text-red-500 flex-shrink-0"
          />

          <!-- Actions -->
          <div class="flex gap-1 flex-shrink-0 opacity-0 hover:opacity-100 transition-opacity">
            <Button
              variant="ghost"
              size="sm"
              @click="handleCopyEntry(entry, $event)"
            >
              <Copy class="w-4 h-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="handleToggleFavorite(entry, $event)"
            >
              <Heart class="w-4 h-4" :class="{ 'fill-red-500 text-red-500': entry.isFavorite }" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              @click="handleDeleteEntry(entry, $event)"
            >
              <Trash2 class="w-4 h-4 text-destructive" />
            </Button>
          </div>
        </div>
      </div>
    </ScrollArea>
    
    <!-- Dialogs -->
    <MergeItemsDialog
      v-model:open="showMergeDialog"
      :entries="selectedTextItems"
      @merged="loadEntries"
    />
    
    <SplitItemsDialog
      v-model:open="showSplitDialog"
      :entry="itemToSplit"
      @split-complete="loadEntries"
    />
    
    <!-- Delete Confirmation Dialog -->
    <AlertDialog :open="showDeleteConfirm" @update:open="showDeleteConfirm = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Item?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this clipboard item? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="confirmDeleteEntry">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    
    <!-- Batch Delete Confirmation Dialog -->
    <AlertDialog :open="showBatchDeleteConfirm" @update:open="showBatchDeleteConfirm = $event">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {{ selectedEntries.length }} Items?</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete {{ selectedEntries.length }} clipboard items? This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction @click="confirmBatchDelete">Delete All</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>

<style scoped>
.clipboard-list {
  width: 100%;
  height: 100%;
}

:deep(mark) {
  background: #fbbf24;
  font-weight: bold;
  border-radius: 2px;
}
</style>

