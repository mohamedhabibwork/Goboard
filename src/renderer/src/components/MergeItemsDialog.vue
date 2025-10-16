<script setup lang="ts">
import { ref, computed, type Ref, type ComputedRef } from 'vue'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Copy, Check, Loader2 } from 'lucide-vue-next'
import type { ClipboardEntry } from '../../../preload/index.d'
import { toast } from 'vue-sonner'

interface Props {
  open: boolean
  entries: ClipboardEntry[]
}

interface Emits {
  (e: 'update:open', value: boolean): void
  (e: 'merged', entry: ClipboardEntry): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const separatorType: Ref<'newline' | 'space' | 'comma' | 'custom'> = ref('newline')
const customSeparator: Ref<string> = ref('')
const isProcessing: Ref<boolean> = ref(false)
const copied: Ref<boolean> = ref(false)

const separator: ComputedRef<string> = computed(() => {
  switch (separatorType.value) {
    case 'newline': return '\n'
    case 'space': return ' '
    case 'comma': return ', '
    case 'custom': return customSeparator.value
    default: return '\n'
  }
})

const mergedPreview: ComputedRef<string> = computed(() => {
  return props.entries
    .map(e => e.content)
    .join(separator.value)
})

const previewLength: ComputedRef<number> = computed(() => {
  return mergedPreview.value.length
})

const closeDialog = (): void => {
  emit('update:open', false)
  // Reset state
  separatorType.value = 'newline'
  customSeparator.value = ''
  copied.value = false
}

const handleMerge = async (): Promise<void> => {
  isProcessing.value = true
  
  try {
    // Create merged entry
    const merged = mergedPreview.value
    
    // Copy to clipboard first
    await window.api.copyToClipboard(merged)
    
    // Wait a moment for clipboard to update
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // The clipboard monitor will automatically capture it
    toast.success('Items merged successfully!', {
      description: `${props.entries.length} items merged into one`
    })
    
    closeDialog()
  } catch (error) {
    console.error('Failed to merge items:', error)
    toast.error('Failed to merge items', {
      description: error instanceof Error ? error.message : 'Unknown error'
    })
  } finally {
    isProcessing.value = false
  }
}

const copyPreview = async (): Promise<void> => {
  try {
    await window.api.copyToClipboard(mergedPreview.value)
    copied.value = true
    toast.success('Preview copied to clipboard')
    
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('Failed to copy preview:', error)
    toast.error('Failed to copy preview')
  }
}
</script>

<template>
  <Dialog :open="open" @update:open="closeDialog">
    <DialogContent class="max-w-3xl max-h-[80vh]">
      <DialogHeader>
        <DialogTitle>Merge Text Items</DialogTitle>
        <DialogDescription>
          Merge {{ entries.length }} items into a single entry. Choose a separator and preview the result.
        </DialogDescription>
      </DialogHeader>

      <div class="space-y-4">
        <!-- Separator Options -->
        <div class="space-y-3">
          <Label>Separator</Label>
          <RadioGroup v-model="separatorType" class="space-y-2">
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="newline" id="newline" />
              <Label for="newline" class="font-normal cursor-pointer">
                New Line (↵)
              </Label>
            </div>
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="space" id="space" />
              <Label for="space" class="font-normal cursor-pointer">
                Space
              </Label>
            </div>
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="comma" id="comma" />
              <Label for="comma" class="font-normal cursor-pointer">
                Comma (, )
              </Label>
            </div>
            <div class="flex items-center space-x-2">
              <RadioGroupItem value="custom" id="custom" />
              <Label for="custom" class="font-normal cursor-pointer">
                Custom
              </Label>
            </div>
          </RadioGroup>

          <div v-if="separatorType === 'custom'" class="ml-6">
            <Input
              v-model="customSeparator"
              placeholder="Enter custom separator (e.g., | or ---)"
              class="max-w-xs"
            />
          </div>
        </div>

        <!-- Items to Merge -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label>Items to Merge ({{ entries.length }})</Label>
            <Badge variant="outline">
              {{ previewLength.toLocaleString() }} characters
            </Badge>
          </div>
          <ScrollArea class="h-32 border rounded-md p-3 bg-muted/30">
            <div class="space-y-2">
              <div
                v-for="(entry, index) in entries"
                :key="entry.id"
                class="p-2 bg-background border rounded text-sm"
              >
                <div class="flex items-start justify-between gap-2">
                  <span class="text-xs text-muted-foreground font-mono">#{index + 1}</span>
                  <p class="flex-1 line-clamp-2">{{ entry.content }}</p>
                  <Badge variant="secondary" class="text-xs">
                    {{ entry.content.length }}
                  </Badge>
                </div>
              </div>
            </div>
          </ScrollArea>
        </div>

        <!-- Preview -->
        <div class="space-y-2">
          <div class="flex items-center justify-between">
            <Label>Preview</Label>
            <Button
              variant="ghost"
              size="sm"
              @click="copyPreview"
              :disabled="isProcessing"
            >
              <Check v-if="copied" class="w-4 h-4 mr-2" />
              <Copy v-else class="w-4 h-4 mr-2" />
              Copy Preview
            </Button>
          </div>
          <ScrollArea class="h-48 border rounded-md bg-muted/50">
            <Textarea
              :model-value="mergedPreview"
              readonly
              class="min-h-48 border-0 bg-transparent resize-none font-mono text-sm"
              placeholder="Preview will appear here..."
            />
          </ScrollArea>
        </div>
      </div>

      <DialogFooter>
        <Button variant="outline" @click="closeDialog" :disabled="isProcessing">
          Cancel
        </Button>
        <Button @click="handleMerge" :disabled="isProcessing || entries.length === 0">
          <Loader2 v-if="isProcessing" class="w-4 h-4 mr-2 animate-spin" />
          Merge Items
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>

