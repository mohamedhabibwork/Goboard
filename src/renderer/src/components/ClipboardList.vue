<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import ClipboardEntry from './ClipboardEntry.vue'
import type { ClipboardEntry as ClipboardEntryType } from '../../../preload/index.d'

interface Props {
  selectedEntries?: any[]
  searchQuery?: string
  filterType?: string
  showFavoritesOnly?: boolean
  reloadTrigger?: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'select-entry': [entry: any, event: MouseEvent]
}>()

const clipboardEntries = ref<ClipboardEntryType[]>([])
const loading = ref(true)

// Load entries from database
const loadEntries = async () => {
  try {
    loading.value = true
    
    if (props.showFavoritesOnly) {
      clipboardEntries.value = await window.api.getFavorites()
    } else if (props.searchQuery) {
      clipboardEntries.value = await window.api.searchEntries(props.searchQuery)
    } else if (props.filterType && props.filterType !== 'all') {
      clipboardEntries.value = await window.api.getEntriesByType(props.filterType)
    } else {
      clipboardEntries.value = await window.api.getEntries(50, 0)
    }
  } catch (error) {
    console.error('Failed to load entries:', error)
  } finally {
    loading.value = false
  }
}

const handleEntryClick = (entry: ClipboardEntryType, event: MouseEvent) => {
  emit('select-entry', entry, event)
}

const toggleFavorite = async (entry: ClipboardEntryType) => {
  try {
    await window.api.toggleFavorite(entry.id)
    // Update local state
    entry.isFavorite = entry.isFavorite ? 0 : 1
  } catch (error) {
    console.error('Failed to toggle favorite:', error)
  }
}

const copyEntry = async (entry: ClipboardEntryType) => {
  try {
    await navigator.clipboard.writeText(entry.content)
    // Could show a toast notification here
    console.log('Copied to clipboard:', entry.id)
  } catch (error) {
    console.error('Failed to copy:', error)
  }
}

const addNoteToEntry = async (entry: ClipboardEntryType) => {
  const currentNote = entry.notes || ''
  const note = prompt('Add a note to this entry:', currentNote)
  
  if (note !== null && note !== currentNote) {
    try {
      await window.api.updateNotes(entry.id, note)
      entry.notes = note
      console.log('Note saved for entry:', entry.id)
    } catch (error) {
      console.error('Failed to save note:', error)
    }
  }
}

const deleteEntry = async (entry: ClipboardEntryType) => {
  if (!confirm('Are you sure you want to delete this entry?')) {
    return
  }
  
  try {
    await window.api.deleteEntry(entry.id)
    // Reload the list to reflect changes
    await loadEntries()
  } catch (error) {
    console.error('Failed to delete entry:', error)
  }
}

// Listen for new clipboard entries
const handleNewEntry = (entry: ClipboardEntryType) => {
  // Add to the top of the list
  clipboardEntries.value.unshift(entry)
}

onMounted(() => {
  loadEntries()
  window.api.onNewEntry(handleNewEntry)
})

onUnmounted(() => {
  window.api.removeNewEntryListener()
})

// Reload when filter props change
watch(() => [props.searchQuery, props.filterType, props.showFavoritesOnly, props.reloadTrigger], () => {
  loadEntries()
})
</script>

<template>
  <div class="flex-1 overflow-y-auto">
    <div v-if="clipboardEntries.length === 0" class="flex flex-col items-center justify-center h-full text-center p-8">
      <div class="w-16 h-16 text-base-content/40 mb-4">
        <svg fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
        </svg>
      </div>
      <h3 class="text-lg font-semibold mb-2">No clipboard history</h3>
      <p class="text-sm text-base-content/60">
        Copy something to get started. All your clipboard history will appear here.
      </p>
    </div>
    
    <div v-else>
      <ClipboardEntry
        v-for="entry in clipboardEntries"
        :key="entry.id"
        :entry="entry"
        :is-selected="selectedEntries?.some(e => e.id === entry.id) ?? false"
        @click="handleEntryClick(entry, $event)"
        @toggle-favorite="toggleFavorite(entry)"
        @delete="deleteEntry(entry)"
        @copy="copyEntry(entry)"
        @add-note="addNoteToEntry(entry)"
      />
    </div>
  </div>
</template>
