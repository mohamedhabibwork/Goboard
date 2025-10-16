<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue'
import { Button } from '@/components/ui/button'
import { Settings, Sun, Minus, Square, X, Pause, Play } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

defineEmits<{
  'toggle-theme': []
  'open-settings': []
}>()

const isMonitoring: Ref<boolean> = ref(true)

const minimize = (): void => {
  window.electron.ipcRenderer.send('window:minimize')
}

const maximize = (): void => {
  window.electron.ipcRenderer.send('window:maximize')
}

const close = (): void => {
  window.electron.ipcRenderer.send('window:close')
}

const toggleMonitoring = async (): Promise<void> => {
  try {
    if (isMonitoring.value) {
      await window.api.pauseMonitoring()
      isMonitoring.value = false
      toast.info('Monitoring paused', {
        description: 'Clipboard monitoring is now paused'
      })
    } else {
      await window.api.resumeMonitoring()
      isMonitoring.value = true
      toast.success('Monitoring resumed', {
        description: 'Clipboard monitoring is now active'
      })
    }
  } catch (error) {
    console.error('Failed to toggle monitoring:', error)
    toast.error('Failed to toggle monitoring')
  }
}

onMounted(async () => {
  try {
    const status = await window.api.getMonitorStatus()
    isMonitoring.value = status.isRunning
  } catch (error) {
    console.error('Failed to get monitor status:', error)
  }
})
</script>

<template>
  <div class="title-bar">
    <div class="title-bar-drag-region">
      <div class="title-bar-title">
        <span class="app-icon">📋</span>
        <span class="app-name">GoBoard</span>
      </div>
    </div>
    
    <div class="title-bar-controls">
      <Button 
        @click="toggleMonitoring"
        variant="ghost"
        size="icon"
        class="title-bar-button theme-button"
        :class="{ 'monitoring-paused': !isMonitoring }"
        :title="isMonitoring ? 'Pause monitoring (Ctrl+P)' : 'Resume monitoring (Ctrl+P)'"
      >
        <Pause v-if="isMonitoring" class="w-4 h-4" />
        <Play v-else class="w-4 h-4" />
      </Button>
      
      <Button 
        @click="$emit('open-settings')"
        variant="ghost"
        size="icon"
        class="title-bar-button theme-button"
        title="Settings"
      >
        <Settings class="w-4 h-4" />
      </Button>
      
      <Button 
        @click="$emit('toggle-theme')"
        variant="ghost"
        size="icon"
        class="title-bar-button theme-button"
        title="Toggle theme"
      >
        <Sun class="w-4 h-4" />
      </Button>
      
      <Button 
        @click="minimize" 
        variant="ghost"
        size="icon"
        class="title-bar-button"
        title="Minimize"
      >
        <Minus class="w-4 h-4" />
      </Button>
      
      <Button 
        @click="maximize" 
        variant="ghost"
        size="icon"
        class="title-bar-button"
        title="Maximize"
      >
        <Square class="w-4 h-4" />
      </Button>
      
      <Button 
        @click="close" 
        variant="ghost"
        size="icon"
        class="title-bar-button close-button"
        title="Close"
      >
        <X class="w-4 h-4" />
      </Button>
    </div>
  </div>
</template>

<style scoped>
.title-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 40px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  user-select: none;
  flex-shrink: 0;
}

.title-bar-drag-region {
  flex: 1;
  display: flex;
  align-items: center;
  height: 100%;
  -webkit-app-region: drag;
  padding-left: 12px;
}

.title-bar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 14px;
}

.app-icon {
  font-size: 18px;
}

.app-name {
  letter-spacing: 0.5px;
}

.title-bar-controls {
  display: flex;
  height: 100%;
  -webkit-app-region: no-drag;
}

.title-bar-button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 100%;
  border: none;
  background: transparent;
  color: white;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.title-bar-button:hover {
  background-color: rgba(255, 255, 255, 0.1);
}

.title-bar-button.theme-button {
  width: 40px;
}

.title-bar-button.monitoring-paused {
  background-color: rgba(251, 191, 36, 0.2);
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

.title-bar-button.close-button:hover {
  background-color: #e81123;
}

.title-bar-button:active {
  background-color: rgba(255, 255, 255, 0.2);
}
</style>
