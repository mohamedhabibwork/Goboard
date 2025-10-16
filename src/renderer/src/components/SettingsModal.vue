<script setup lang="ts">
import { ref, onMounted } from 'vue'

const emit = defineEmits<{
  close: []
}>()

// Settings state
const autoLaunch = ref(false)
const keepHistoryDays = ref(30)
const enableNotifications = ref(true)
const monitoringEnabled = ref(true)
const maxEntries = ref(1000)

// Load settings from localStorage
onMounted(() => {
  const savedSettings = localStorage.getItem('goboard-settings')
  if (savedSettings) {
    try {
      const settings = JSON.parse(savedSettings)
      autoLaunch.value = settings.autoLaunch ?? false
      keepHistoryDays.value = settings.keepHistoryDays ?? 30
      enableNotifications.value = settings.enableNotifications ?? true
      monitoringEnabled.value = settings.monitoringEnabled ?? true
      maxEntries.value = settings.maxEntries ?? 1000
    } catch (error) {
      console.error('Failed to load settings:', error)
    }
  }
})

const saveSettings = () => {
  const settings = {
    autoLaunch: autoLaunch.value,
    keepHistoryDays: keepHistoryDays.value,
    enableNotifications: enableNotifications.value,
    monitoringEnabled: monitoringEnabled.value,
    maxEntries: maxEntries.value
  }
  localStorage.setItem('goboard-settings', JSON.stringify(settings))
  emit('close')
}

const clearHistory = async () => {
  if (confirm('Are you sure you want to clear all clipboard history? This cannot be undone.')) {
    try {
      await window.api.clearOldEntries(0) // Clear all
      alert('Clipboard history cleared successfully')
    } catch (error) {
      console.error('Failed to clear history:', error)
      alert('Failed to clear history')
    }
  }
}

const clearOldEntries = async () => {
  try {
    const deleted = await window.api.clearOldEntries(keepHistoryDays.value)
    alert(`Cleared ${deleted} old entries`)
  } catch (error) {
    console.error('Failed to clear old entries:', error)
  }
}
</script>

<template>
  <div class="modal modal-open">
    <div class="modal-box max-w-2xl">
      <h3 class="font-bold text-lg mb-4">Settings</h3>
      
      <div class="space-y-6">
        <!-- General Settings -->
        <div>
          <h4 class="font-semibold mb-3 text-base-content/80">General</h4>
          
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input 
                type="checkbox" 
                v-model="autoLaunch"
                class="checkbox checkbox-primary" 
              />
              <span class="label-text">Launch on system startup</span>
            </label>
          </div>
          
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input 
                type="checkbox" 
                v-model="monitoringEnabled"
                class="checkbox checkbox-primary" 
              />
              <span class="label-text">Enable clipboard monitoring</span>
            </label>
          </div>
          
          <div class="form-control">
            <label class="label cursor-pointer justify-start gap-3">
              <input 
                type="checkbox" 
                v-model="enableNotifications"
                class="checkbox checkbox-primary" 
              />
              <span class="label-text">Show notifications</span>
            </label>
          </div>
        </div>
        
        <!-- History Settings -->
        <div>
          <h4 class="font-semibold mb-3 text-base-content/80">History</h4>
          
          <div class="form-control">
            <label class="label">
              <span class="label-text">Keep history for (days)</span>
              <span class="label-text-alt">{{ keepHistoryDays }} days</span>
            </label>
            <input 
              type="range" 
              v-model.number="keepHistoryDays"
              min="1" 
              max="365" 
              class="range range-primary" 
              step="1"
            />
            <div class="w-full flex justify-between text-xs px-2 mt-1">
              <span>1 day</span>
              <span>30 days</span>
              <span>365 days</span>
            </div>
          </div>
          
          <div class="form-control mt-4">
            <label class="label">
              <span class="label-text">Maximum entries</span>
              <span class="label-text-alt">{{ maxEntries }} entries</span>
            </label>
            <input 
              type="range" 
              v-model.number="maxEntries"
              min="100" 
              max="10000" 
              class="range range-primary" 
              step="100"
            />
            <div class="w-full flex justify-between text-xs px-2 mt-1">
              <span>100</span>
              <span>5000</span>
              <span>10000</span>
            </div>
          </div>
        </div>
        
        <!-- Keyboard Shortcuts -->
        <div>
          <h4 class="font-semibold mb-3 text-base-content/80">Keyboard Shortcuts</h4>
          <div class="space-y-2">
            <div class="flex justify-between items-center p-3 bg-base-200 rounded-lg">
              <span class="text-sm">Toggle window</span>
              <kbd class="kbd kbd-sm">Ctrl</kbd>
              <span>+</span>
              <kbd class="kbd kbd-sm">Alt</kbd>
              <span>+</span>
              <kbd class="kbd kbd-sm">V</kbd>
            </div>
            <div class="flex justify-between items-center p-3 bg-base-200 rounded-lg">
              <span class="text-sm">Multi-select</span>
              <kbd class="kbd kbd-sm">Ctrl</kbd>
              <span>+</span>
              <kbd class="kbd kbd-sm">Click</kbd>
            </div>
          </div>
        </div>
        
        <!-- Danger Zone -->
        <div>
          <h4 class="font-semibold mb-3 text-error">Danger Zone</h4>
          <div class="flex gap-2">
            <button 
              @click="clearOldEntries"
              class="btn btn-warning btn-sm"
            >
              Clear Old Entries
            </button>
            <button 
              @click="clearHistory"
              class="btn btn-error btn-sm"
            >
              Clear All History
            </button>
          </div>
        </div>
      </div>
      
      <div class="modal-action">
        <button @click="emit('close')" class="btn btn-ghost">Cancel</button>
        <button @click="saveSettings" class="btn btn-primary">Save Settings</button>
      </div>
    </div>
    <div class="modal-backdrop" @click="emit('close')"></div>
  </div>
</template>
