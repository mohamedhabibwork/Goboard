<script setup lang="ts">
import ClipboardList from './ClipboardList.vue'
import type { ClipboardEntry as ClipboardEntryType } from '../../../preload/index.d'

interface Props {
  selectedEntries?: ClipboardEntryType[]
  reloadTrigger?: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  'select-entry': [entry: ClipboardEntryType, event: MouseEvent]
}>()

const handleEntrySelect = (entry: ClipboardEntryType, event: MouseEvent): void => {
  emit('select-entry', entry, event)
}
</script>

<template>
  <div class="bg-background flex flex-col h-full overflow-hidden w-full">
    <!-- Clipboard History List (now includes integrated search/filter) -->
    <ClipboardList 
      :selected-entries="props.selectedEntries"
      :reload-trigger="props.reloadTrigger"
      @select-entry="handleEntrySelect"
    />
  </div>
</template>
