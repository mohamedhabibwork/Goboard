<script setup lang="ts">
import { Skeleton } from '@/components/ui/skeleton'

interface Props {
  count?: number
}

const props = withDefaults(defineProps<Props>(), {
  count: 5
})
</script>

<template>
  <div class="space-y-3 p-4">
    <div
      v-for="i in count"
      :key="i"
      class="flex items-center gap-3 p-3"
    >
      <!-- Checkbox skeleton -->
      <Skeleton class="w-4 h-4 rounded" />
      
      <!-- Icon skeleton -->
      <Skeleton class="w-5 h-5 rounded" />
      
      <!-- Content skeleton -->
      <div class="flex-1 space-y-2">
        <Skeleton class="h-4 w-3/4" />
        <Skeleton class="h-3 w-1/2" />
      </div>
      
      <!-- Action buttons skeleton -->
      <Skeleton class="w-8 h-8 rounded" />
      <Skeleton class="w-8 h-8 rounded" />
      <Skeleton class="w-8 h-8 rounded" />
    </div>
  </div>
</template>

