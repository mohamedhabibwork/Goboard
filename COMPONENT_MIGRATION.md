# Component Migration Guide

This guide helps you migrate existing custom components to use shadcn-vue components for better consistency and maintainability.

## Current vs shadcn-vue Components

### ✅ Already Using shadcn-vue

Your `SettingsPage.vue` already uses shadcn-vue components:
- ✅ Button
- ✅ Checkbox  
- ✅ Label
- ✅ Select
- ✅ Card
- ✅ Alert

### 🔄 Custom Components to Consider Migrating

Review these custom components and consider replacing with shadcn-vue equivalents:

1. **Toast.vue** → Use `vue-sonner` (already added to App.vue)
2. **TitleBar.vue** → Keep as custom (Electron-specific)
3. **Sidebar.vue** → Could use shadcn-vue Sidebar component
4. **PreviewPanel.vue** → Review for shadcn-vue components
5. **ApplicationManager.vue** → Could use Dialog, Table, etc.

## Migration Examples

### Before: Custom Toast

```vue
<!-- Old: Custom Toast.vue -->
<template>
  <div class="toast">{{ message }}</div>
</template>
```

### After: vue-sonner

```vue
<!-- New: Using vue-sonner (shadcn-vue) -->
<script setup lang="ts">
import { toast } from 'vue-sonner'

// Usage:
toast.success('Settings saved!')
toast.error('Failed to save')
toast.info('Processing...')
</script>
```

The `<Toaster />` component is already added to `App.vue`, so you can use `toast()` anywhere!

---

### Before: Custom Button

```vue
<template>
  <button class="btn btn-primary" @click="onClick">
    {{ label }}
  </button>
</template>

<style>
.btn {
  padding: 8px 16px;
  border-radius: 4px;
}
.btn-primary {
  background: blue;
  color: white;
}
</style>
```

### After: shadcn-vue Button

```vue
<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
</script>

<template>
  <Button variant="default" @click="onClick">
    {{ label }}
  </Button>
</template>
```

**Available variants**: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link`  
**Available sizes**: `default`, `sm`, `lg`, `icon`

---

### Before: Custom Modal/Dialog

```vue
<template>
  <div v-if="isOpen" class="modal-overlay" @click="close">
    <div class="modal-content" @click.stop>
      <h2>{{ title }}</h2>
      <p>{{ description }}</p>
      <button @click="close">Close</button>
    </div>
  </div>
</template>
```

### After: shadcn-vue Dialog

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import Button from '@/components/ui/button/Button.vue'

const open = ref(false)
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Button>Open</Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{{ title }}</DialogTitle>
        <DialogDescription>{{ description }}</DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" @click="open = false">Close</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

---

### Before: Custom Input

```vue
<template>
  <div class="input-wrapper">
    <label>{{ label }}</label>
    <input 
      :type="type"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="input"
    />
  </div>
</template>
```

### After: shadcn-vue Input + Label

```vue
<script setup lang="ts">
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
</script>

<template>
  <div class="space-y-2">
    <Label :for="id">{{ label }}</Label>
    <Input 
      :id="id"
      :type="type"
      v-model="modelValue"
    />
  </div>
</template>
```

---

### Before: Custom Dropdown/Select

```vue
<template>
  <select v-model="selected" class="custom-select">
    <option v-for="opt in options" :key="opt.value" :value="opt.value">
      {{ opt.label }}
    </option>
  </select>
</template>
```

### After: shadcn-vue Select

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const selected = ref('')
</script>

<template>
  <Select v-model="selected">
    <SelectTrigger class="w-[180px]">
      <SelectValue placeholder="Select..." />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectItem 
          v-for="opt in options" 
          :key="opt.value" 
          :value="opt.value"
        >
          {{ opt.label }}
        </SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
</template>
```

---

### Before: Custom Card

```vue
<template>
  <div class="card">
    <div class="card-header">
      <h3>{{ title }}</h3>
    </div>
    <div class="card-body">
      <slot />
    </div>
  </div>
</template>
```

### After: shadcn-vue Card

```vue
<script setup lang="ts">
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>{{ title }}</CardTitle>
      <CardDescription>{{ description }}</CardDescription>
    </CardHeader>
    <CardContent>
      <slot />
    </CardContent>
    <CardFooter v-if="$slots.footer">
      <slot name="footer" />
    </CardFooter>
  </Card>
</template>
```

---

## Component Replacement Checklist

When migrating a custom component:

1. **Identify the shadcn-vue equivalent**
   - Check `src/renderer/src/components/ui/` for available components
   - Reference [shadcn-vue docs](https://www.shadcn-vue.com/docs/components)

2. **Update imports**
   ```ts
   // Old
   import CustomButton from './CustomButton.vue'
   
   // New
   import Button from '@/components/ui/button/Button.vue'
   ```

3. **Update props and events**
   - Check the component's TypeScript interface
   - Most shadcn-vue components use standard HTML attributes

4. **Update styling**
   - Use Tailwind utility classes instead of custom CSS
   - Leverage variants (e.g., `variant="destructive"`)

5. **Test thoroughly**
   - Verify functionality
   - Check theme switching (light/dark mode)
   - Test keyboard navigation and accessibility

## Benefits of Using shadcn-vue

✅ **Consistent Design**: All components follow the same design system  
✅ **Accessibility**: Built with Radix Vue (WAI-ARIA compliant)  
✅ **TypeScript**: Full type safety out of the box  
✅ **Themeable**: Works seamlessly with your theme system  
✅ **Composable**: Components work well together  
✅ **Maintainable**: Less custom code to maintain  
✅ **Modern**: Uses latest Vue 3 features (Composition API, `<script setup>`)

## Next Steps

1. Review your custom components
2. Identify which can be replaced with shadcn-vue
3. Migrate one component at a time
4. Test each migration before moving to the next
5. Remove old custom component files after successful migration

---

**Need help?** Check the [SHADCN_SETUP.md](./SHADCN_SETUP.md) for examples and usage patterns.
