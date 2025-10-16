<script setup lang="ts">
import { ref, onMounted } from 'vue'
import TitleBar from './components/TitleBar.vue'
import Sidebar from './components/Sidebar.vue'
import PreviewPanel from './components/PreviewPanel.vue'
import SettingsPage from './components/SettingsPage.vue'
import Toast from './components/Toast.vue'
import { useToast } from './composables/useToast'

const selectedEntries = ref<any[]>([])
const currentView = ref<'main' | 'settings'>('main')
const currentTheme = ref<'light' | 'dark'>('light')
const { toasts, removeToast } = useToast()

const reloadTrigger = ref(0)

const handleEntrySelect = (entry: any, event?: MouseEvent) => {
  if (event?.ctrlKey || event?.metaKey) {
    // Multi-select with Ctrl/Cmd
    const index = selectedEntries.value.findIndex(e => e.id === entry.id)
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

const handleEntryDeleted = () => {
  // Clear selection after delete
  selectedEntries.value = []
  // Trigger reload in Sidebar
  reloadTrigger.value++
}

const toggleTheme = () => {
  currentTheme.value = currentTheme.value === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', currentTheme.value)
  localStorage.setItem('theme', currentTheme.value)
}

const openSettings = () => {
  currentView.value = 'settings'
}

const closeSettings = () => {
  currentView.value = 'main'
}

onMounted(() => {
  // Restore theme from localStorage
  const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null
  if (savedTheme) {
    currentTheme.value = savedTheme
    document.documentElement.setAttribute('data-theme', savedTheme)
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
      <!-- Sidebar with clipboard history -->
      <Sidebar 
        :selected-entries="selectedEntries"
        :reload-trigger="reloadTrigger"
        @select-entry="handleEntrySelect"
      />
      
      <!-- Preview Panel -->
      <PreviewPanel 
        :entry="selectedEntries[0]" 
        :selected-count="selectedEntries.length"
        @entry-deleted="handleEntryDeleted"
      />
    </div>
    
    <!-- Settings Page -->
    <SettingsPage 
      v-if="currentView === 'settings'"
      @close="closeSettings"
    />

    <!-- Toast Notifications -->
    <Toast
      v-for="toast in toasts"
      :key="toast.id"
      :message="toast.message"
      :type="toast.type"
      :duration="toast.duration"
      @close="removeToast(toast.id)"
    />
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
</style>
