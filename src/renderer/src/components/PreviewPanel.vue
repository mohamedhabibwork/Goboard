<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from '../composables/useToast'

interface Props {
  entry?: any
  selectedCount?: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'entry-deleted': []
}>()

const { success, error } = useToast()

const formatTimestamp = (timestamp: number | Date): string => {
  if (!timestamp) return ''
  const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(date)
}

const formatSize = (bytes: number): string => {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const isCodeType = computed(() => {
  if (!props.entry) return false
  return ['code', 'json', 'html', 'css', 'javascript'].includes(props.entry.contentType)
})

const copyToClipboard = async () => {
  if (!props.entry) return
  
  try {
    await window.api.copyToClipboard(props.entry.content)
    success('Copied to clipboard!')
  } catch (err) {
    console.error('Failed to copy:', err)
    error('Failed to copy to clipboard')
  }
}

const deleteEntry = async () => {
  if (!props.entry) return
  
  if (!confirm('Are you sure you want to delete this entry?')) {
    return
  }
  
  try {
    await window.api.deleteEntry(props.entry.id)
    success('Entry deleted successfully')
    emit('entry-deleted')
  } catch (err) {
    console.error('Failed to delete:', err)
    error('Failed to delete entry')
  }
}
</script>

<template>
  <div class="flex-1 bg-base-100 flex flex-col overflow-hidden">
    <div v-if="!entry" class="flex flex-col items-center justify-center h-full text-center p-8">
      <div class="w-16 h-16 text-base-content/40 mb-4">
        <svg fill="currentColor" viewBox="0 0 20 20">
          <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
          <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
        </svg>
      </div>
      <h3 class="text-lg font-semibold mb-2">No entry selected</h3>
      <p class="text-sm text-base-content/60">
        Select a clipboard entry from the list to view its details
      </p>
    </div>
    
    <template v-else>
      <!-- Header with actions -->
      <div class="p-4 border-b border-base-300 flex items-center justify-between">
        <h2 class="text-lg font-semibold">Preview</h2>
        <div class="flex items-center gap-2">
          <button
            @click="copyToClipboard"
            class="btn btn-primary btn-sm gap-2"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
              <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
            </svg>
            Copy
          </button>
          
          <button
            @click="deleteEntry"
            class="btn btn-error btn-sm gap-2"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            Delete
          </button>
        </div>
      </div>
      
      <!-- Content Preview -->
      <div class="p-4 overflow-auto h-full">
        <div class="mb-4">
          <h3 class="text-sm font-medium text-base-content/60 mb-2">Content</h3>
          
          <!-- Code/JSON Preview -->
          <div v-if="isCodeType" class="preview-code">
            <pre class="whitespace-pre-wrap break-words">{{ entry.content }}</pre>
          </div>
          
          <!-- URL Preview -->
          <div v-else-if="entry.contentType === 'url'" class="space-y-2">
            <a 
              :href="entry.content" 
              target="_blank"
              class="link link-primary break-all"
            >
              {{ entry.content }}
            </a>
          </div>
          
          <!-- Text Preview -->
          <div v-else class="p-4 bg-base-200 rounded-lg">
            <p class="whitespace-pre-wrap break-words">
              {{ entry.content }}
            </p>
          </div>
        </div>
        
        <!-- Metadata Section -->
        <div class="mt-4 pt-4 border-t border-base-300">
          <h3 class="text-sm font-medium text-base-content/60 mb-3">Details</h3>
          
          <div class="space-y-2">
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Source Application</span>
              <span class="flex items-center gap-2">
                <span>{{ entry.appIcon }}</span>
                {{ entry.sourceApp }}
              </span>
            </div>
            
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Window Title</span>
              <span>{{ entry.windowTitle }}</span>
            </div>
            
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Timestamp</span>
              <span>{{ formatTimestamp(entry.timestamp) }}</span>
            </div>
            
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Content Type</span>
              <span class="capitalize">{{ entry.contentType }}</span>
            </div>
            
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Size</span>
              <span>{{ formatSize(entry.size) }}</span>
            </div>
            
            <div class="flex justify-between py-2 text-sm">
              <span class="text-base-content/60 font-medium">Favorite</span>
              <span>
                <span v-if="entry.isFavorite" class="text-warning">⭐ Yes</span>
                <span v-else class="text-base-content/50">No</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
