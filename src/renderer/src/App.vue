<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue'
import TitleBar from './components/TitleBar.vue'
import Sidebar from './components/Sidebar.vue'
import PreviewPanel from './components/PreviewPanel.vue'
import SettingsPage from './components/SettingsPage.vue'
import { Toaster } from './components/ui/sonner'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from './components/ui/resizable'
import type { ClipboardEntry as ClipboardEntryType } from '../../preload/index.d'

type ViewMode = 'main' | 'settings'
type Theme = 'light' | 'dark'

const selectedEntries: Ref<ClipboardEntryType[]> = ref([])
const currentView: Ref<ViewMode> = ref('main')
const currentTheme: Ref<Theme> = ref('light')

const reloadTrigger: Ref<number> = ref(0)

const handleEntrySelect = (entry: ClipboardEntryType, event?: MouseEvent): void => {
  if (event?.ctrlKey || event?.metaKey) {
    // Multi-select with Ctrl/Cmd
    const index: number = selectedEntries.value.findIndex((e: ClipboardEntryType) => e.id === entry.id)
    if (index > -1) {
      selectedEntries.value.splice(index, 1)
    } else {
      selectedEntries.value.push(entry)
    }
  } else {
    // Single select
    selectedEntries.value = [entry]
  }
}

const handleEntryDeleted = (): void => {
  // Clear selection after delete
  selectedEntries.value = []
  // Trigger reload in Sidebar
  reloadTrigger.value++
}

const toggleTheme = (): void => {
  currentTheme.value = currentTheme.value === 'light' ? 'dark' : 'light'

  if (currentTheme.value === 'dark') {
    document.documentElement.classList.add('dark')
  } else {
    document.documentElement.classList.remove('dark')
  }

  localStorage.setItem('theme', currentTheme.value)
}

const openSettings = (): void => {
  currentView.value = 'settings'
}

const closeSettings = (): void => {
  currentView.value = 'main'
}

onMounted(() => {
  // Restore theme from localStorage
  const savedTheme: string | null = localStorage.getItem('theme')
  if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
    currentTheme.value = savedTheme as Theme

    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }
})
</script>

<template>
  <div class="app-container">
    <!-- Custom Title Bar -->
    <TitleBar 
      @toggle-theme="toggleTheme"
      @open-settings="openSettings"
    />
    
    <!-- Main Content -->
    <div v-if="currentView === 'main'" class="app-content">
      <ResizablePanelGroup direction="horizontal" class="h-full">
        <!-- Sidebar with clipboard history -->
        <ResizablePanel :default-size="30" :min-size="20" :max-size="50">
          <Sidebar 
            :selected-entries="selectedEntries"
            :reload-trigger="reloadTrigger"
            @select-entry="handleEntrySelect"
          />
        </ResizablePanel>
        
        <ResizableHandle />
        
        <!-- Preview Panel -->
        <ResizablePanel :default-size="70" :min-size="50">
          <PreviewPanel 
            :entry="selectedEntries[0]" 
            :selected-count="selectedEntries.length"
            @entry-deleted="handleEntryDeleted"
          />
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
    
    <!-- Settings Page -->
    <SettingsPage 
      v-if="currentView === 'settings'"
      @close="closeSettings"
    />

    <!-- shadcn-vue Sonner Toaster -->
    <Toaster position="top-right" rich-colors />
  </div>
</template>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
}

.app-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

/* Responsive: Stack vertically on small screens */
@media (max-width: 768px) {
  .app-content {
    flex-direction: column;
  }
}
</style>
