<script setup lang="ts">
import { reactive } from 'vue'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ElectronVersions {
  electron: string
  chrome: string
  node: string
}

const versions = reactive({ ...window.electron.process.versions } as unknown as ElectronVersions)
</script>

<template>
  <Card class="w-full max-w-md">
    <CardHeader>
      <CardTitle class="text-lg">System Information</CardTitle>
    </CardHeader>
    <CardContent class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">Electron</span>
        <Badge variant="secondary">{{ versions.electron }}</Badge>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">Chromium</span>
        <Badge variant="secondary">{{ versions.chrome }}</Badge>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">Node.js</span>
        <Badge variant="secondary">{{ versions.node }}</Badge>
      </div>
    </CardContent>
  </Card>
</template>
