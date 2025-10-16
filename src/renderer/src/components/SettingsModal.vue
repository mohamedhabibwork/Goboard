<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Separator } from '@/components/ui/separator'
import { Card } from '@/components/ui/card'
import { AlertTriangle } from 'lucide-vue-next'
import { toast } from 'vue-sonner'

interface Settings {
  autoLaunch: boolean
  keepHistoryDays: number
  enableNotifications: boolean
  monitoringEnabled: boolean
  maxEntries: number
}

const emit = defineEmits<{
  close: []
}>()

// Settings state
const autoLaunch: Ref<boolean> = ref(false)
const keepHistoryDays: Ref<number> = ref(30)
const enableNotifications: Ref<boolean> = ref(true)
const monitoringEnabled: Ref<boolean> = ref(true)
const maxEntries: Ref<number> = ref(1000)

// Load settings from localStorage
onMounted(() => {
  const savedSettings: string | null = localStorage.getItem('goboard-settings')
  if (savedSettings) {
    try {
      const settings: Partial<Settings> = JSON.parse(savedSettings)
      autoLaunch.value = settings.autoLaunch ?? false
      keepHistoryDays.value = settings.keepHistoryDays ?? 30
      enableNotifications.value = settings.enableNotifications ?? true
      monitoringEnabled.value = settings.monitoringEnabled ?? true
      maxEntries.value = settings.maxEntries ?? 1000
    } catch (error: unknown) {
      console.error('Failed to load settings:', error)
    }
  }
})

const saveSettings = (): void => {
  const settings: Settings = {
    autoLaunch: autoLaunch.value,
    keepHistoryDays: keepHistoryDays.value,
    enableNotifications: enableNotifications.value,
    monitoringEnabled: monitoringEnabled.value,
    maxEntries: maxEntries.value
  }
  localStorage.setItem('goboard-settings', JSON.stringify(settings))
  toast.success('Settings saved successfully!')
  emit('close')
}

const clearHistory = async (): Promise<void> => {
  try {
    await window.api.clearOldEntries(0)
    toast.success('Clipboard history cleared successfully')
  } catch (error: unknown) {
    console.error('Failed to clear history:', error)
    toast.error('Failed to clear history')
  }
}

const clearOldEntries = async (): Promise<void> => {
  try {
    const deleted: number = await window.api.clearOldEntries(keepHistoryDays.value)
    toast.success(`Cleared ${deleted} old entries`)
  } catch (error: unknown) {
    console.error('Failed to clear old entries:', error)
    toast.error('Failed to clear old entries')
  }
}
</script>

<template>
  <Dialog :open="true" @update:open="(open) => !open && $emit('close')">
    <DialogContent class="max-w-2xl max-h-[80vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Settings</DialogTitle>
      </DialogHeader>
      
      <div class="space-y-6 py-4">
        <!-- General Settings -->
        <div class="space-y-4">
          <h4 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider">General</h4>
          
          <div class="flex items-center space-x-3">
            <Checkbox id="autoLaunch" v-model:checked="autoLaunch" />
            <Label for="autoLaunch" class="cursor-pointer">Launch on system startup</Label>
          </div>
          
          <div class="flex items-center space-x-3">
            <Checkbox id="monitoring" v-model:checked="monitoringEnabled" />
            <Label for="monitoring" class="cursor-pointer">Enable clipboard monitoring</Label>
          </div>
          
          <div class="flex items-center space-x-3">
            <Checkbox id="notifications" v-model:checked="enableNotifications" />
            <Label for="notifications" class="cursor-pointer">Show notifications</Label>
          </div>
        </div>
        
        <Separator />
        
        <!-- History Settings -->
        <div class="space-y-4">
          <h4 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider">History</h4>
          
          <div class="space-y-2">
            <div class="flex justify-between">
              <Label>Keep history for (days)</Label>
              <span class="text-sm text-muted-foreground">{{ keepHistoryDays }} days</span>
            </div>
            <Slider 
              :model-value="[keepHistoryDays]"
              @update:model-value="(val) => keepHistoryDays = val[0]"
              :min="1" 
              :max="365" 
              :step="1"
            />
            <div class="flex justify-between text-xs text-muted-foreground">
              <span>1 day</span>
              <span>365 days</span>
            </div>
          </div>
          
          <div class="space-y-2">
            <div class="flex justify-between">
              <Label>Maximum entries</Label>
              <span class="text-sm text-muted-foreground">{{ maxEntries }}</span>
            </div>
            <Slider 
              :model-value="[maxEntries]"
              @update:model-value="(val) => maxEntries = val[0]"
              :min="100" 
              :max="10000" 
              :step="100"
            />
            <div class="flex justify-between text-xs text-muted-foreground">
              <span>100</span>
              <span>10,000</span>
            </div>
          </div>
        </div>
        
        <Separator />
        
        <!-- Keyboard Shortcuts -->
        <div class="space-y-3">
          <h4 class="font-semibold text-sm text-muted-foreground uppercase tracking-wider">Keyboard Shortcuts</h4>
          <Card class="p-3 bg-muted/50">
            <div class="flex justify-between items-center">
              <span class="text-sm">Toggle window</span>
              <div class="flex items-center gap-1">
                <kbd class="px-2 py-1 text-xs bg-background border rounded">Ctrl</kbd>
                <span class="text-muted-foreground">+</span>
                <kbd class="px-2 py-1 text-xs bg-background border rounded">Alt</kbd>
                <span class="text-muted-foreground">+</span>
                <kbd class="px-2 py-1 text-xs bg-background border rounded">V</kbd>
              </div>
            </div>
          </Card>
          <Card class="p-3 bg-muted/50">
            <div class="flex justify-between items-center">
              <span class="text-sm">Multi-select</span>
              <div class="flex items-center gap-1">
                <kbd class="px-2 py-1 text-xs bg-background border rounded">Ctrl</kbd>
                <span class="text-muted-foreground">+</span>
                <kbd class="px-2 py-1 text-xs bg-background border rounded">Click</kbd>
              </div>
            </div>
          </Card>
        </div>
        
        <Separator />
        
        <!-- Danger Zone -->
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <AlertTriangle class="h-4 w-4 text-destructive" />
            <h4 class="font-semibold text-sm text-destructive uppercase tracking-wider">Danger Zone</h4>
          </div>
          <div class="flex gap-2">
            <Button 
              variant="outline"
              size="sm"
              @click="clearOldEntries"
            >
              Clear Old Entries
            </Button>
            <Button 
              variant="destructive"
              size="sm"
              @click="clearHistory"
            >
              Clear All History
            </Button>
          </div>
        </div>
      </div>
      
      <DialogFooter>
        <Button variant="ghost" @click="$emit('close')">Cancel</Button>
        <Button @click="saveSettings">Save Settings</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
