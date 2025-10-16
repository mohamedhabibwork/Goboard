<script setup lang="ts">
import { computed,ref } from 'vue'

interface Props {
  entry: any
  isSelected: boolean
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'click': [event: MouseEvent]
  'toggle-favorite': []
  'delete': []
  'copy': []
  'add-note': []
}>()

const showContextMenu = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)

const handleClick = (event: MouseEvent) => {
  emit('click', event)
}

const handleContextMenu = (event: MouseEvent) => {
  event.preventDefault()
  showContextMenu.value = true
  contextMenuX.value = event.clientX
  contextMenuY.value = event.clientY
}

const closeContextMenu = () => {
  showContextMenu.value = false
}

const copyToClipboard = () => {
  emit('copy')
  closeContextMenu()
}

const addNote = () => {
  emit('add-note')
  closeContextMenu()
}

const toggleFav = () => {
  emit('toggle-favorite')
  closeContextMenu()
}

const deleteItem = () => {
  emit('delete')
  closeContextMenu()
}

const formatTimestamp = (timestamp: number | Date): string => {
  const date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

const getContentTypeBadgeClass = (type: string): string => {
  const classes: Record<string, string> = {
    text: 'badge-neutral',
    url: 'badge-primary',
    code: 'badge-secondary',
    json: 'badge-success',
    html: 'badge-warning',
    markdown: 'badge-info',
    image: 'badge-error',
    email: 'badge-accent'
  }
  return classes[type] || 'badge-neutral'
}

const truncatedContent = computed(() => {
  const content = props.entry.content
  if (content.length > 120) {
    return content.substring(0, 120) + '...'
  }
  return content
})

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
</script>

<template>
  <div 
    :class="['clipboard-entry px-4 py-3 border-b border-base-300 cursor-pointer transition-all hover:bg-base-200', { 'selected bg-primary/10': isSelected }]"
    role="button"
    tabindex="0"
    @click="handleClick"
    @contextmenu="handleContextMenu"
  >
    <div class="flex items-start gap-3">
      <!-- App Icon -->
      <div class="flex-shrink-0 text-2xl mt-1">
        {{ entry.appIcon }}
      </div>
      
      <!-- Entry Content -->
      <div class="flex-1 min-w-0">
        <div class="flex items-center justify-between mb-1">
          <div class="flex items-center gap-2">
            <span class="text-sm font-medium">
              {{ entry.sourceApp }}
            </span>
            <span :class="['badge badge-sm', getContentTypeBadgeClass(entry.contentType)]">
              {{ entry.contentType }}
            </span>
          </div>
          
          <div class="entry-actions flex items-center gap-1">
            <button
              @click.stop="$emit('toggle-favorite')"
              class="btn btn-ghost btn-xs btn-circle"
              :title="entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'"
            >
              <svg 
                class="w-4 h-4"
                :class="entry.isFavorite ? 'text-warning' : ''"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
            
            <button
              @click.stop="$emit('delete')"
              class="btn btn-ghost btn-xs btn-circle hover:btn-error"
              title="Delete entry"
            >
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
        
        <p class="text-sm text-base-content/60 truncate mb-1">
          {{ entry.windowTitle }}
        </p>
        
        <p class="text-sm line-clamp-2 mb-2">
          {{ truncatedContent }}
        </p>
        
        <div class="flex items-center justify-between text-xs text-base-content/50">
          <span>{{ formatTimestamp(entry.timestamp) }}</span>
          <span>{{ formatSize(entry.size) }}</span>
        </div>
      </div>
    </div>

    <!-- Context Menu -->
    <Teleport to="body">
      <div 
        v-if="showContextMenu"
        @click="closeContextMenu"
        class="fixed inset-0 z-50"
      >
        <ul 
          :style="{ top: contextMenuY + 'px', left: contextMenuX + 'px' }"
          class="menu bg-base-100 rounded-box shadow-lg border border-base-300 w-56 absolute z-50"
          @click.stop
        >
          <li>
            <a @click="copyToClipboard">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
              </svg>
              Copy to Clipboard
            </a>
          </li>
          <li>
            <a @click="toggleFav">
              <svg class="w-4 h-4" :class="entry.isFavorite ? 'text-warning' : ''" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              {{ entry.isFavorite ? 'Remove from Favorites' : 'Add to Favorites' }}
            </a>
          </li>
          <li>
            <a @click="addNote">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Add Note
            </a>
          </li>
          <div class="divider my-0"></div>
          <li>
            <a @click="deleteItem" class="text-error">
              <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
              </svg>
              Delete
            </a>
          </li>
        </ul>
      </div>
    </Teleport>
  </div>
</template>
