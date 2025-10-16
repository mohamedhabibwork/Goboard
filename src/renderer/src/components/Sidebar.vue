<script setup lang="ts">
import { ref } from 'vue'
import ClipboardList from './ClipboardList.vue'

interface Props {
  selectedEntries?: any[]
  reloadTrigger?: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'select-entry': [entry: any, event: MouseEvent]
}>()

const searchQuery = ref('')
const filterType = ref('all')
const showFavoritesOnly = ref(false)
const showFilterDropdown = ref(false)
const currentFilterLabel = ref('All Types')

const contentTypes = [
  { value: 'all', label: 'All Types' },
  { value: 'text', label: 'Text' },
  { value: 'url', label: 'URL' },
  { value: 'code', label: 'Code' },
  { value: 'image', label: 'Image' },
  { value: 'json', label: 'JSON' },
  { value: 'html', label: 'HTML' },
  { value: 'markdown', label: 'Markdown' }
]

const handleSearch = (value: string) => {
  searchQuery.value = value
}

const handleFilterChange = (type: string) => {
  filterType.value = type
  showFilterDropdown.value = false
  currentFilterLabel.value = type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)
  handleSearch('');
}

const toggleFavorites = () => {
  showFavoritesOnly.value = !showFavoritesOnly.value
}

const handleEntrySelect = (entry: any, event: MouseEvent) => {
  emit('select-entry', entry, event)
}
</script>

<template>
  <div class="w-80 bg-base-100 border-r border-base-300 flex flex-col h-full overflow-hidden">
    <!-- Header with search and controls -->
    <div class="p-4 border-b border-base-300 flex flex-col gap-3">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <button 
            @click="toggleFavorites"
            :class="['btn btn-sm btn-ghost btn-circle', { 'btn-primary': showFavoritesOnly }]"
            title="Show favorites only"
          >
            <svg class="w-5 h-5" :fill="showFavoritesOnly ? 'currentColor' : 'none'" :stroke="showFavoritesOnly ? 'none' : 'currentColor'" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
            </svg>
          </button>
          
          <span class="text-xs font-medium text-base-content/60 uppercase tracking-wider">
            {{ showFavoritesOnly ? 'Favorites' : 'All Clips' }}
          </span>
        </div>
      </div>
      
      <!-- Search Bar -->
      <label class="input input-bordered flex items-center gap-2">
        <svg class="w-4 h-4 opacity-70" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
        </svg>
        <input 
          v-model="searchQuery"
          type="text" 
          placeholder="Search clipboard..." 
          class="grow"
        />
      </label>
      
      <!-- Filter Dropdown -->
      <div class="dropdown dropdown-bottom w-full">
        <label 
          tabindex="0"
          class="btn btn-ghost btn-sm w-full justify-between"
        >
          <span class="text-sm">{{ currentFilterLabel || 'All Types' }}</span>
          <svg 
            class="w-4 h-4 transition-transform duration-200"
            fill="currentColor" 
            viewBox="0 0 20 20"
          >
            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </label>
        
        <ul 
          tabindex="0"
          class="dropdown-content menu bg-base-100 rounded-box z-[1] w-full p-2 shadow-lg border border-base-300 mt-1"
        >
          <li v-for="type in contentTypes" :key="type.value">
            <a
              @click="handleFilterChange(type.value)"
              :class="{ 'active': filterType === type.value }"
            >
              <svg 
                v-if="filterType === type.value"
                class="w-4 h-4" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
              </svg>
              <span>{{ type.label }}</span>
            </a>
          </li>
        </ul>
      </div>
    </div>
    
    <!-- Clipboard History List -->
    <ClipboardList 
      :selected-entries="props.selectedEntries"
      :search-query="searchQuery"
      :filter-type="filterType"
      :show-favorites-only="showFavoritesOnly"
      :reload-trigger="props.reloadTrigger"
      @select-entry="handleEntrySelect"
    />
  </div>
</template>
