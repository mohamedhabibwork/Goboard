<script setup lang="ts">
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { AlertCircle, Loader2, FileText } from 'lucide-vue-next'
import { Alert, AlertDescription } from '@/components/ui/alert'
import type { ClipboardEntry } from '../../../preload/index.d'
import { toast } from 'vue-sonner'

interface Props {
  open: boolean
  entry: ClipboardEntry | null
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'split-complete'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const splitType: Ref<'line' | 'custom'> = ref('line')
const customDelimiter: Ref<string> = ref('')
const isProcessing: Ref<boolean> = ref(false)

const splitItems: ComputedRef<string[]> = computed(() => {
  if (!props.entry) return []
  
  const content = props.entry.content
  let items: string[] = []
  
  if (splitType.value === 'line') {
    items = content.split(/\r?\n/)
  } else if (splitType.value === 'custom' && customDelimiter.value) {
    items = content.split(customDelimiter.value)
  } else {
    items = [content]
  }
  
  // Filter out empty items
  return items.filter(item => item.trim().length > 0)
})

const closeDialog = (): void => {
  emit('update:open', false)
  // Reset state
  splitType.value = 'line'
  customDelimiter.value = ''
}

const handleSplit = async (): Promise<void> => {
  if (!props.entry || splitItems.value.length === 0) return
  
  isProcessing.value = true
  
  try {
    // Copy each split item to clipboard
    // The clipboard monitor will automatically capture each one
    for (let i = 0; i < splitItems.value.length; i++) {
      await window.api.copyToClipboard(splitItems.value[i])
      // Small delay between copies to ensure each is captured
      await new Promise(resolve => setTimeout(resolve, 150))
    }
    
    toast.success('Items split successfully!', {
      description: `Split into ${splitItems.value.length} items`
    })
    
    emit('split-complete')
    closeDialog()
  } catch (error) {
    console.error('Failed to split items:', error)
    toast.error('Failed to split items', {
      description: error instanceof Error ? error.message : 'Unknown error'
    })
  } finally {
    isProcessing.value = false
  }
}
</script>

<template>
  <Dialog :open="open" @update:open="closeDialog">
    <DialogContent class="max-w-3xl max-h-[80vh]">
      <DialogHeader>
        <DialogTitle>Split Text Item</DialogTitle>
        <DialogDescription>
          Split this text into multiple clipboard entries. Choose how to split the content.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4">
        <!-- Split Options -->
        <div class="space-y-3">
          <Label>Split By</Label>
          <RadioGroup v-model="splitType" class="space-y-2">
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="line" id="line" />
              <Label for="line" class="font-normal cursor-pointer">
                Line Breaks (↵) - One item per line
              </Label>
            </div>
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="custom" id="custom-split" />
              <Label for="custom-split" class="font-normal cursor-pointer">
                Custom Delimiter
              </Label>
            </div>
          </RadioGroup>

          <div v-if="splitType === 'custom'" class="ml-6">
            <Input
              v-model="customDelimiter"
              placeholder="Enter delimiter (e.g., |, ---, ###)"
              class="max-w-xs"
            />
          </div>
        </div>

        <!-- Original Content -->
        <div class="space-y-2">
          <Label>Original Content</Label>
          <ScrollArea class="h-32 border rounded-md p-3 bg-muted/30">
            <pre class="text-sm whitespace-pre-wrap">{{ entry?.content }}</pre>
          </ScrollArea>
        </div>

        <!-- Split Preview -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label>Preview ({{ splitItems.length }} items)</Label>
            <Badge :variant="splitItems.length > 1 ? 'default' : 'secondary'">
              {{ splitItems.length }} {{ splitItems.length === 1 ? 'item' : 'items' }}
            </Badge>
          </div>
          
          <ScrollArea v-if="splitItems.length > 0" class="h-64 border rounded-md p-3 bg-muted/50">
            <div class="space-y-2">
              <div
                v-for="(item, index) in splitItems"
                :key="index"
                class="p-3 bg-background border rounded"
              >
                <div class="flex items-start gap-2">
                  <FileText class="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div class="flex-1 space-y-1">
                    <div class="flex items-center justify-between">
                      <span class="text-xs text-muted-foreground font-mono">Item #{index + 1}</span>
                      <Badge variant="outline" class="text-xs">
                        {{ item.length }} chars
                      </Badge>
                    </div>
                    <pre class="text-sm whitespace-pre-wrap break-words">{{ item }}</pre>
                  </div>
                </div>
                <Separator v-if="index < splitItems.length - 1" class="mt-2" />
              </div>
            </div>
          </ScrollArea>

          <Alert v-else>
            <AlertCircle class="w-4 h-4" />
            <AlertDescription>
              No items to split. Try changing the delimiter or split method.
            </AlertDescription>
          </Alert>
        </div>

        <!-- Warning -->
        <Alert v-if="splitItems.length > 20">
          <AlertCircle class="w-4 h-4" />
          <AlertDescription>
            Splitting into {{ splitItems.length }} items. This may take a moment to process.
          </AlertDescription>
        </Alert>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="closeDialog" :disabled="isProcessing">
          Cancel
        </Button>
        <Button 
          @click="handleSplit" 
          :disabled="isProcessing || splitItems.length === 0 || !entry"
        >
          <Loader2 v-if="isProcessing" class="w-4 h-4 mr-2 animate-spin" />
          Split into {{ splitItems.length }} Items
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

