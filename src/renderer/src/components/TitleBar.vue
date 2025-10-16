<script setup lang="ts">

const emit = defineEmits<{
  'toggle-theme': []
  'open-settings': []
}>()

const minimize = () => {
  window.electron.ipcRenderer.send('window:minimize')
}

const maximize = () => {
  window.electron.ipcRenderer.send('window:maximize')
}

const close = () => {
  window.electron.ipcRenderer.send('window:close')
}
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
      <button 
        @click="$emit('open-settings')"
        class="title-bar-button theme-button"
        title="Settings"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
        </svg>
      </button>
      
      <button 
        @click="$emit('toggle-theme')"
        class="title-bar-button theme-button"
        title="Toggle theme"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
          <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
        </svg>
      </button>
      
      <button 
        @click="minimize" 
        class="title-bar-button"
        title="Minimize"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
        </svg>
      </button>
      
      <button 
        @click="maximize" 
        class="title-bar-button"
        title="Maximize"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
        </svg>
      </button>
      
      <button 
        @click="close" 
        class="title-bar-button close-button"
        title="Close"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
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

.title-bar-button.close-button:hover {
  background-color: #e81123;
}

.title-bar-button:active {
  background-color: rgba(255, 255, 255, 0.2);
}
</style>
