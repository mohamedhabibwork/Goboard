import { resolve } from 'path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// This file is needed for shadcn-vue CLI to detect the framework
// The actual build uses electron.vite.config.ts
export default defineConfig({
  resolve: {
    alias: {
      '@renderer': resolve('src/renderer/src'),
      '@': resolve('src/renderer/src'),
      '@components': resolve('src/renderer/src/components'),
      '@composables': resolve('src/renderer/src/composables'),
      '@lib': resolve('src/renderer/src/lib')
    }
  },
  plugins: [vue(), tailwindcss()]
})
