<script setup lang="ts">
import { ref, computed, watch, onMounted, type Ref, type ComputedRef } from 'vue'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import {
  Copy, Heart, Trash2, Link2, Download, FileText, Mail, Palette,
  Clock, Zap, Tag as TagIcon, Edit3, X, Plus, ExternalLink
} from 'lucide-vue-next'
import type { ClipboardEntry, Tag } from '../../../preload/index.d'

interface Props {
  entry?: ClipboardEntry
  selectedCount: number
}

interface Emits {
  (e: 'entry-deleted'): void
}

const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const isEditing: Ref<boolean> = ref(false)
const editingTitle: Ref<string> = ref('')
const editingNotes: Ref<string> = ref('')
const tags: Ref<Tag[]> = ref([])
const entryTags: Ref<Tag[]> = ref([])
const newTagName: Ref<string> = ref('')
const showTagInput: Ref<boolean> = ref(false)

const formattedTimestamp: ComputedRef<string> = computed(() => {
  if (!props.entry) return ''
  const date = new Date(props.entry.timestamp)
  return date.toLocaleString()
})

const contentTypeLabel: ComputedRef<string> = computed(() => {
  if (!props.entry) return ''
  const types: Record<string, string> = {
    'text': 'Text',
    'image': 'Image',
    'file': 'File',
    'link': 'Link',
    'url': 'URL',
    'color': 'Color',
    'email': 'Email',
    'rtf': 'Rich Text',
    'html': 'HTML',
    'json': 'JSON',
    'code': 'Code',
    'markdown': 'Markdown'
  }
  return types[props.entry.contentType] || 'Unknown'
})

const humanFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

const copyToClipboard = async (): Promise<void> => {
  if (!props.entry) return
  await window.api.copyToClipboard(props.entry.content)
}

const toggleFavorite = async (): Promise<void> => {
  if (!props.entry) return
  await window.api.toggleFavorite(props.entry.id)
}

const deleteEntry = async (): Promise<void> => {
  if (!props.entry) return
  if (confirm('Are you sure you want to delete this item?')) {
    await window.api.deleteEntry(props.entry.id)
    emit('entry-deleted')
  }
}

const saveCustomTitle = async (): Promise<void> => {
  if (!props.entry) return
  await window.api.updateCustomTitle(props.entry.id, editingTitle.value)
  isEditing.value = false
}

const saveNotes = async (): Promise<void> => {
  if (!props.entry) return
  await window.api.updateNotes(props.entry.id, editingNotes.value)
}

const createTag = async (): Promise<void> => {
  if (!newTagName.value.trim() || !props.entry) return
  const tag = await window.api.createTag(newTagName.value)
  if (tag) {
    await window.api.addTagToEntry(props.entry.id, tag.id)
    await loadTags()
    newTagName.value = ''
    showTagInput.value = false
  }
}

const addExistingTag = async (tag: Tag): Promise<void> => {
  if (!props.entry) return
  await window.api.addTagToEntry(props.entry.id, tag.id)
  await loadTags()
}

const removeTag = async (tag: Tag): Promise<void> => {
  if (!props.entry) return
  await window.api.removeTagFromEntry(props.entry.id, tag.id)
  await loadTags()
}

const loadTags = async (): Promise<void> => {
  tags.value = await window.api.getTags()
  if (props.entry) {
    entryTags.value = await window.api.getEntryTags(props.entry.id)
  }
}

const availableTags: ComputedRef<Tag[]> = computed(() => {
  return tags.value.filter(tag => !entryTags.value.some(t => t.id === tag.id))
})

const openLink = (): void => {
  if (!props.entry) return
  const url = props.entry.content
  if (url.startsWith('http')) {
    window.open(url, '_blank')
  }
}

const pasteToApp = async (): Promise<void> => {
  if (!props.entry) return
  await window.api.pasteToActiveApp(props.entry.content)
}

onMounted(() => {
  loadTags()
})

watch(() => props.entry?.id, () => {
  if (props.entry) {
    editingTitle.value = props.entry.customTitle || ''
    editingNotes.value = props.entry.notes || ''
    loadTags()
  }
})
</script>

<template>
  <div v-if="!entry" class="flex flex-col items-center justify-center h-full bg-background p-8 gap-4">
    <FileText class="w-12 h-12 text-muted-foreground opacity-50" />
    <p class="text-sm text-muted-foreground">Select an item to preview</p>
  </div>

  <div v-else class="flex flex-col h-full bg-background overflow-hidden">
    <!-- Header with Title and Actions -->
    <div class="flex items-start justify-between p-6 border-b border-border">
      <div class="flex-1 min-w-0">
        <div v-if="isEditing" class="flex gap-2">
          <Input
            v-model="editingTitle"
            placeholder="Custom title..."
            class="text-lg font-semibold"
          />
          <Button size="sm" @click="saveCustomTitle">Save</Button>
          <Button size="sm" variant="outline" @click="isEditing = false">Cancel</Button>
        </div>
        <div v-else class="flex items-center gap-2">
          <h2 class="text-lg font-semibold truncate">
            {{ editingTitle || 'Untitled' }}
          </h2>
          <Button
            size="sm"
            variant="ghost"
            @click="isEditing = true"
          >
            <Edit3 class="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div class="flex gap-2 flex-shrink-0">
        <Button
          size="sm"
          variant="ghost"
          @click="toggleFavorite"
        >
          <Heart :class="{ 'fill-red-500 text-red-500': entry.isFavorite }" class="w-4 h-4" />
        </Button>
        <Button
          size="sm"
          variant="ghost"
          @click="deleteEntry"
        >
          <Trash2 class="w-4 h-4 text-destructive" />
        </Button>
      </div>
    </div>

    <!-- Content Area -->
    <ScrollArea class="flex-1">
      <div class="flex flex-col gap-6 p-6">
        <!-- Content Preview -->
        <div class="space-y-2">
          <h3 class="font-semibold text-sm">Content</h3>
          <Card v-if="entry.contentType === 'text'" class="p-4 bg-muted font-mono text-sm overflow-auto max-h-40">
            {{ entry.content }}
          </Card>
          <Card v-else-if="entry.contentType === 'image'" class="p-4 bg-muted flex items-center justify-center max-h-40">
            <img :src="entry.content" :alt="editingTitle" class="max-h-40 object-contain" />
          </Card>
          <Card v-else-if="entry.contentType === 'link' || entry.contentType === 'url'" class="p-4 hover:bg-accent cursor-pointer" @click="openLink">
            <div class="flex items-center gap-2">
              <ExternalLink class="w-4 h-4" />
              <span class="text-blue-600 dark:text-blue-400 truncate">{{ entry.content }}</span>
            </div>
          </Card>
          <Card v-else-if="entry.contentType === 'json'" class="p-4 bg-muted">
            <pre class="font-mono text-xs overflow-auto max-h-96">{{ JSON.stringify(JSON.parse(entry.content), null, 2) }}</pre>
          </Card>
          <Card v-else-if="entry.contentType === 'code'" class="p-4 bg-muted">
            <pre class="font-mono text-sm overflow-auto max-h-96"><code>{{ entry.content }}</code></pre>
          </Card>
          <Card v-else-if="entry.contentType === 'markdown'" class="p-4 bg-muted">
            <pre class="font-mono text-sm overflow-auto max-h-96 whitespace-pre-wrap">{{ entry.content }}</pre>
          </Card>
          <Card v-else-if="entry.contentType === 'html'" class="p-4 bg-muted">
            <pre class="font-mono text-xs overflow-auto max-h-96"><code>{{ entry.content }}</code></pre>
          </Card>
          <Card v-else-if="entry.contentType === 'color'" class="p-4">
            <div class="flex items-center gap-4">
              <div class="w-24 h-24 rounded border border-border" :style="{ backgroundColor: entry.content }" />
              <div class="space-y-2 font-mono text-sm">
                <div>Hex: {{ entry.content }}</div>
                <div v-if="entry.metadata?.rgb">RGB: {{ entry.metadata.rgb }}</div>
                <div v-if="entry.metadata?.hsl">HSL: {{ entry.metadata.hsl }}</div>
              </div>
            </div>
          </Card>
          <Card v-else-if="entry.contentType === 'email'" class="p-4">
            <div class="flex items-center gap-2">
              <Mail class="w-4 h-4" />
              <a :href="`mailto:${entry.content}`" class="text-blue-600 dark:text-blue-400">
                {{ entry.content }}
              </a>
            </div>
          </Card>
          <Card v-else-if="entry.contentType === 'file'" class="p-4">
            <div class="flex items-center gap-2">
              <FileText class="w-4 h-4" />
              <span class="truncate">{{ entry.content }}</span>
            </div>
          </Card>
          <Card v-else class="p-4 text-muted-foreground">
            [{{ contentTypeLabel }} content]
          </Card>
        </div>

        <Separator />

        <!-- Metadata -->
        <div class="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p class="text-muted-foreground">Type</p>
            <p class="font-semibold">{{ contentTypeLabel }}</p>
          </div>
          <div>
            <p class="text-muted-foreground">Size</p>
            <p class="font-semibold">{{ humanFileSize(entry.size) }}</p>
          </div>
          <div>
            <p class="text-muted-foreground">Source</p>
            <p class="font-semibold truncate">{{ entry.sourceApp }}</p>
          </div>
          <div>
            <p class="text-muted-foreground">Copies</p>
            <p class="font-semibold">{{ entry.copyCount }}x</p>
          </div>
          <div class="col-span-2">
            <p class="text-muted-foreground">Copied at</p>
            <p class="font-semibold text-xs">{{ formattedTimestamp }}</p>
          </div>
        </div>

        <Separator />

        <!-- Tags -->
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <h3 class="font-semibold text-sm flex items-center gap-2">
              <TagIcon class="w-4 h-4" />
              Tags
            </h3>
            <Button
              size="sm"
              variant="ghost"
              @click="showTagInput = !showTagInput"
            >
              <Plus class="w-4 h-4" />
            </Button>
          </div>

          <div v-if="entryTags.length > 0" class="flex flex-wrap gap-2">
            <Badge
              v-for="tag in entryTags"
              :key="tag.id"
              class="flex items-center gap-1 cursor-pointer"
              :style="{ backgroundColor: tag.color + '20', color: tag.color, borderColor: tag.color }"
              variant="outline"
            >
              {{ tag.name }}
              <X
                class="w-3 h-3 cursor-pointer hover:opacity-70"
                @click="removeTag(tag)"
              />
            </Badge>
          </div>

          <div v-if="showTagInput" class="flex gap-2">
            <Input
              v-model="newTagName"
              placeholder="New tag name..."
              class="text-sm"
              @keyup.enter="createTag"
            />
            <Button size="sm" @click="createTag">Add</Button>
          </div>

          <div v-if="availableTags.length > 0" class="space-y-2">
            <p class="text-xs text-muted-foreground">Existing tags:</p>
            <div class="flex flex-wrap gap-2">
              <Badge
                v-for="tag in availableTags"
                :key="tag.id"
                class="cursor-pointer hover:opacity-70"
                @click="addExistingTag(tag)"
              >
                + {{ tag.name }}
              </Badge>
            </div>
          </div>
        </div>

        <Separator />

        <!-- Notes -->
        <div class="space-y-2">
          <h3 class="font-semibold text-sm">Notes</h3>
          <Textarea
            v-model="editingNotes"
            placeholder="Add notes about this item..."
            class="min-h-20"
            @blur="saveNotes"
          />
        </div>
      </div>
    </ScrollArea>

    <!-- Action Buttons -->
    <div class="flex gap-2 p-6 border-t border-border bg-card">
      <Button
        class="flex-1"
        @click="copyToClipboard"
      >
        <Copy class="w-4 h-4 mr-2" />
        Copy
      </Button>
      <Button
        class="flex-1"
        variant="outline"
        @click="pasteToApp"
      >
        Paste to App
      </Button>
    </div>
  </div>
</template>

<style scoped>
/* Responsive: Hide on mobile by default, show on demand */
@media (max-width: 768px) {
  .flex {
    flex-direction: column;
  }
}

/* Responsive: Compact on tablets */
@media (max-width: 1024px) {
  :deep(.text-sm) {
    font-size: 0.813rem;
  }
}
</style>
