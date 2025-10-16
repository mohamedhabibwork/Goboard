<script setup lang="ts">
import { computed, type ComputedRef } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from '@/components/ui/context-menu'
import { Star, Trash2, Copy, FileText } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { ClipboardEntry as ClipboardEntryType } from '../../../preload/index.d'

interface Props {
  entry: ClipboardEntryType
  isSelected: boolean
}

type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive'

const props = defineProps<Props>()
const emit = defineEmits<{
  'click': [event: MouseEvent]
  'toggle-favorite': []
  'delete': []
  'copy': []
  'add-note': []
}>()

const handleClick = (event: MouseEvent): void => {
  emit('click', event)
}

const copyToClipboard = (): void => {
  emit('copy')
}

const addNote = (): void => {
  emit('add-note')
}

const toggleFav = (): void => {
  emit('toggle-favorite')
}

const deleteItem = (): void => {
  emit('delete')
}

const formatTimestamp = (timestamp: number | Date): string => {
  const date: Date = typeof timestamp === 'number' ? new Date(timestamp) : timestamp
  const now: Date = new Date()
  const diff: number = now.getTime() - date.getTime()
  const minutes: number = Math.floor(diff / 60000)
  const hours: number = Math.floor(diff / 3600000)
  const days: number = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return `${days}d ago`
}

const getContentTypeBadgeVariant = (type: string): BadgeVariant => {
  const variants: Record<string, BadgeVariant> = {
    text: 'secondary',
    url: 'default',
    code: 'secondary',
    json: 'default',
    html: 'outline',
    markdown: 'outline',
    image: 'destructive',
    email: 'default'
  }
  return variants[type] || 'secondary'
}

const truncatedContent: ComputedRef<string> = computed(() => {
  const content: string = props.entry.content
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
  <ContextMenu>
    <ContextMenuTrigger as-child>
      <div 
        :class="cn(
          'clipboard-entry px-4 py-3 border-b cursor-pointer transition-all hover:bg-accent',
          isSelected && 'bg-primary/10 border-l-4 border-l-primary'
        )"
        role="button"
        tabindex="0"
        @click="handleClick"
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
                <Badge :variant="getContentTypeBadgeVariant(entry.contentType)" class="text-xs">
                  {{ entry.contentType }}
                </Badge>
              </div>
              
              <div class="entry-actions flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="icon-sm"
                  variant="ghost"
                  @click.stop="$emit('toggle-favorite')"
                  :title="entry.isFavorite ? 'Remove from favorites' : 'Add to favorites'"
                >
                  <Star 
                    :class="cn('h-4 w-4', entry.isFavorite && 'fill-yellow-400 text-yellow-400')"
                  />
                </Button>
                
                <Button
                  size="icon-sm"
                  variant="ghost"
                  @click.stop="$emit('delete')"
                  title="Delete entry"
                >
                  <Trash2 class="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <p class="text-sm text-muted-foreground truncate mb-1">
              {{ entry.windowTitle }}
            </p>
            
            <p class="text-sm line-clamp-2 mb-2">
              {{ truncatedContent }}
            </p>
            
            <div class="flex items-center justify-between text-xs text-muted-foreground">
              <span>{{ formatTimestamp(entry.timestamp) }}</span>
              <span>{{ formatSize(entry.size) }}</span>
            </div>
          </div>
        </div>
      </div>
    </ContextMenuTrigger>

    
    <ContextMenuContent class="w-56">
      <ContextMenuItem @select="copyToClipboard">
        <Copy class="mr-2 h-4 w-4" />
        <span>Copy to Clipboard</span>
      </ContextMenuItem>
      
      <ContextMenuItem @select="toggleFav">
        <Star :class="cn('mr-2 h-4 w-4', entry.isFavorite && 'fill-yellow-400 text-yellow-400')" />
        <span>{{ entry.isFavorite ? 'Remove from Favorites' : 'Add to Favorites' }}</span>
      </ContextMenuItem>
      
      <ContextMenuItem @select="addNote">
        <FileText class="mr-2 h-4 w-4" />
        <span>Add Note</span>
      </ContextMenuItem>
      
      <ContextMenuSeparator />
      
      <ContextMenuItem @select="deleteItem" class="text-destructive focus:text-destructive">
        <Trash2 class="mr-2 h-4 w-4" />
        <span>Delete</span>
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
</template>
