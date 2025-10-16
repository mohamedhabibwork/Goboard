# shadcn-vue Best Practices for GoBoard

## 🎨 Styling Guidelines

### Use the `cn()` Utility

Always use the `cn()` utility from `@/lib/utils` for combining classes:

```vue
<script setup lang="ts">
import { cn } from '@/lib/utils'

const isActive = ref(true)
const isDisabled = ref(false)
</script>

<template>
  <Button 
    :class="cn(
      'w-full',
      isActive && 'bg-green-500',
      isDisabled && 'opacity-50 cursor-not-allowed'
    )"
  >
    Click Me
  </Button>
</template>
```

### Design Tokens (CSS Variables)

Use semantic color tokens instead of hardcoded colors:

```vue
<!-- ❌ Don't do this -->
<div class="bg-gray-100 text-gray-900">Content</div>

<!-- ✅ Do this -->
<div class="bg-background text-foreground">Content</div>
<div class="bg-card text-card-foreground">Card content</div>
<div class="bg-primary text-primary-foreground">Primary button</div>
```

### Available Color Tokens

- **Backgrounds**: `bg-background`, `bg-card`, `bg-popover`, `bg-muted`
- **Text**: `text-foreground`, `text-muted-foreground`, `text-primary-foreground`
- **Borders**: `border-border`, `border-input`
- **Accents**: `bg-primary`, `bg-secondary`, `bg-accent`, `bg-destructive`

These automatically adapt to light/dark mode! 🌓

---

## 🔧 Component Patterns

### Controlled vs Uncontrolled Components

Most shadcn-vue components support both patterns:

```vue
<script setup lang="ts">
import { ref } from 'vue'

// Controlled
const isOpen = ref(false)

// Uncontrolled - component manages its own state
</script>

<template>
  <!-- Controlled (you manage state) -->
  <Dialog v-model:open="isOpen">
    <DialogContent>...</DialogContent>
  </Dialog>

  <!-- Uncontrolled (component manages state) -->
  <Dialog>
    <DialogTrigger>Open</DialogTrigger>
    <DialogContent>...</DialogContent>
  </Dialog>
</template>
```

### Polymorphic Components with `as-child`

Use `as-child` to render a component as a different element:

```vue
<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
import { RouterLink } from 'vue-router'
</script>

<template>
  <!-- Render Button as a link -->
  <Button as-child>
    <a href="https://example.com">External Link</a>
  </Button>

  <!-- Render Button as a router link -->
  <Button as-child>
    <RouterLink to="/settings">Settings</RouterLink>
  </Button>
</template>
```

### Composing Components

Build complex UIs by composing simple components:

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
import Button from '@/components/ui/button/Button.vue'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
</script>

<template>
  <Card>
    <CardHeader>
      <div class="flex items-center justify-between">
        <CardTitle>Project Status</CardTitle>
        <Badge variant="success">Active</Badge>
      </div>
      <CardDescription>Current project metrics</CardDescription>
    </CardHeader>
    
    <CardContent class="space-y-4">
      <div>
        <p class="text-sm text-muted-foreground">Tasks completed</p>
        <p class="text-2xl font-bold">24/30</p>
      </div>
      
      <Separator />
      
      <div>
        <p class="text-sm text-muted-foreground">Time remaining</p>
        <p class="text-2xl font-bold">3 days</p>
      </div>
    </CardContent>
    
    <CardFooter>
      <Button class="w-full">View Details</Button>
    </CardFooter>
  </Card>
</template>
```

---

## 📋 Form Best Practices

### Use VeeValidate + Zod

Always use schema validation for forms:

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import Button from '@/components/ui/button/Button.vue'
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'

const formSchema = toTypedSchema(z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  remember: z.boolean().default(false),
}))

const form = useForm({
  validationSchema: formSchema,
  initialValues: {
    email: '',
    password: '',
    remember: false,
  },
})

const onSubmit = form.handleSubmit(async (values) => {
  try {
    await loginUser(values)
    toast.success('Login successful!')
  } catch (error) {
    toast.error('Login failed')
  }
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-6">
    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input 
            type="email" 
            placeholder="you@example.com" 
            v-bind="componentField" 
          />
        </FormControl>
        <FormDescription>
          We'll never share your email
        </FormDescription>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ value, handleChange }" name="remember">
      <FormItem class="flex items-center gap-2">
        <FormControl>
          <Checkbox :checked="value" @update:checked="handleChange" />
        </FormControl>
        <FormLabel class="!mt-0">Remember me</FormLabel>
      </FormItem>
    </FormField>

    <Button type="submit" class="w-full">
      Sign In
    </Button>
  </form>
</template>
```

### Form Field Patterns

```vue
<!-- Text Input -->
<FormField v-slot="{ componentField }" name="username">
  <FormItem>
    <FormLabel>Username</FormLabel>
    <FormControl>
      <Input v-bind="componentField" />
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>

<!-- Textarea -->
<FormField v-slot="{ componentField }" name="bio">
  <FormItem>
    <FormLabel>Bio</FormLabel>
    <FormControl>
      <Textarea v-bind="componentField" />
    </FormControl>
    <FormMessage />
  </FormItem>
</FormField>

<!-- Select -->
<FormField v-slot="{ componentField }" name="country">
  <FormItem>
    <FormLabel>Country</FormLabel>
    <Select v-bind="componentField">
      <FormControl>
        <SelectTrigger>
          <SelectValue placeholder="Select a country" />
        </SelectTrigger>
      </FormControl>
      <SelectContent>
        <SelectItem value="us">United States</SelectItem>
        <SelectItem value="uk">United Kingdom</SelectItem>
      </SelectContent>
    </Select>
    <FormMessage />
  </FormItem>
</FormField>

<!-- Checkbox -->
<FormField v-slot="{ value, handleChange }" name="terms">
  <FormItem class="flex items-start gap-2">
    <FormControl>
      <Checkbox :checked="value" @update:checked="handleChange" />
    </FormControl>
    <div class="space-y-1 leading-none">
      <FormLabel>Accept terms and conditions</FormLabel>
      <FormDescription>
        You agree to our Terms of Service
      </FormDescription>
    </div>
  </FormItem>
</FormField>
```

---

## 🍞 Toast Notifications

### Using vue-sonner

```vue
<script setup lang="ts">
import { toast } from 'vue-sonner'

// Success
const handleSave = async () => {
  try {
    await saveData()
    toast.success('Settings saved successfully!')
  } catch (error) {
    toast.error('Failed to save settings')
  }
}

// With description
toast.success('Event created', {
  description: 'Your event has been successfully created.',
})

// Info
toast.info('Processing your request...')

// Warning
toast.warning('This action cannot be undone')

// Loading
const promise = fetchData()
toast.promise(promise, {
  loading: 'Loading...',
  success: 'Data loaded!',
  error: 'Failed to load data',
})

// Custom duration
toast.success('Quick message', { duration: 2000 })

// With action
toast('Event created', {
  action: {
    label: 'Undo',
    onClick: () => console.log('Undo'),
  },
})
</script>
```

---

## 🎯 Layout Patterns

### Responsive Grid

```vue
<template>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
    <Card v-for="item in items" :key="item.id">
      <CardContent>{{ item.name }}</CardContent>
    </Card>
  </div>
</template>
```

### Flexbox Layouts

```vue
<template>
  <!-- Horizontal stack with gap -->
  <div class="flex items-center gap-4">
    <Button>Cancel</Button>
    <Button variant="default">Save</Button>
  </div>

  <!-- Vertical stack -->
  <div class="flex flex-col gap-4">
    <Card>Item 1</Card>
    <Card>Item 2</Card>
  </div>

  <!-- Space between -->
  <div class="flex items-center justify-between">
    <h2>Title</h2>
    <Button size="icon">×</Button>
  </div>
</template>
```

### Container Sizes

```vue
<template>
  <!-- Full width -->
  <div class="w-full">...</div>

  <!-- Max width with centered -->
  <div class="max-w-2xl mx-auto">...</div>

  <!-- Common max widths -->
  <div class="max-w-xs">Extra small (20rem)</div>
  <div class="max-w-sm">Small (24rem)</div>
  <div class="max-w-md">Medium (28rem)</div>
  <div class="max-w-lg">Large (32rem)</div>
  <div class="max-w-xl">Extra large (36rem)</div>
  <div class="max-w-2xl">2XL (42rem)</div>
</template>
```

---

## 🌙 Dark Mode Patterns

### Conditional Styling

```vue
<template>
  <!-- Automatic with design tokens (recommended) -->
  <div class="bg-background text-foreground">
    Content adapts automatically
  </div>

  <!-- Manual dark mode variants (use sparingly) -->
  <div class="bg-white dark:bg-slate-900 text-black dark:text-white">
    Manual dark mode
  </div>
</template>
```

### Theme-Aware Components

```vue
<script setup lang="ts">
import { computed } from 'vue'

const isDark = computed(() => 
  document.documentElement.classList.contains('dark')
)
</script>

<template>
  <div>
    <p v-if="isDark">Dark mode is active</p>
    <p v-else>Light mode is active</p>
  </div>
</template>
```

---

## ♿ Accessibility Best Practices

### Always Use Labels

```vue
<template>
  <!-- ✅ Good -->
  <div class="space-y-2">
    <Label for="email">Email</Label>
    <Input id="email" type="email" />
  </div>

  <!-- ❌ Bad -->
  <Input type="email" placeholder="Email" />
</template>
```

### Keyboard Navigation

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

// shadcn-vue components handle keyboard navigation automatically
// Arrow keys, Enter, Escape, Tab - all work out of the box!
</script>
```

### Screen Reader Text

```vue
<template>
  <Button size="icon">
    <span class="sr-only">Close dialog</span>
    <X class="h-4 w-4" />
  </Button>
</template>

<style>
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>
```

---

## 🚀 Performance Tips

### Lazy Load Components

```vue
<script setup lang="ts">
import { defineAsyncComponent } from 'vue'

// Lazy load heavy components
const HeavyChart = defineAsyncComponent(
  () => import('@/components/HeavyChart.vue')
)
</script>

<template>
  <Suspense>
    <HeavyChart v-if="showChart" />
    <template #fallback>
      <Skeleton class="h-64 w-full" />
    </template>
  </Suspense>
</template>
```

### Virtualized Lists

For large lists, consider using `@tanstack/vue-table` (already installed):

```vue
<script setup lang="ts">
import { useVirtualizer } from '@tanstack/vue-virtual'
import { ref } from 'vue'

const parentRef = ref<HTMLElement>()
const items = ref(Array.from({ length: 10000 }, (_, i) => `Item ${i}`))

const virtualizer = useVirtualizer({
  count: items.value.length,
  getScrollElement: () => parentRef.value,
  estimateSize: () => 35,
})
</script>
```

---

## 🔍 Common Patterns

### Loading States

```vue
<script setup lang="ts">
import { ref } from 'vue'
import Button from '@/components/ui/button/Button.vue'
import { Loader2 } from 'lucide-vue-next'

const isLoading = ref(false)

const handleSubmit = async () => {
  isLoading.value = true
  try {
    await api.submit()
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <Button :disabled="isLoading" @click="handleSubmit">
    <Loader2 v-if="isLoading" class="mr-2 h-4 w-4 animate-spin" />
    {{ isLoading ? 'Saving...' : 'Save Changes' }}
  </Button>
</template>
```

### Empty States

```vue
<script setup lang="ts">
import { FileX } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
</script>

<template>
  <div class="flex flex-col items-center justify-center p-8 text-center">
    <FileX class="h-12 w-12 text-muted-foreground mb-4" />
    <h3 class="text-lg font-semibold mb-2">No data found</h3>
    <p class="text-sm text-muted-foreground mb-4">
      Get started by creating your first item
    </p>
    <Button>Create Item</Button>
  </div>
</template>
```

### Confirmation Dialogs

```vue
<script setup lang="ts">
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import Button from '@/components/ui/button/Button.vue'

const handleDelete = async () => {
  await deleteItem()
  toast.success('Item deleted')
}
</script>

<template>
  <AlertDialog>
    <AlertDialogTrigger as-child>
      <Button variant="destructive">Delete</Button>
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
        <AlertDialogDescription>
          This action cannot be undone. This will permanently delete your item.
        </AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction @click="handleDelete">
          Delete
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
```

---

## 📚 Further Reading

- [shadcn-vue Documentation](https://www.shadcn-vue.com/)
- [Radix Vue](https://www.radix-vue.com/)
- [TailwindCSS v4 Docs](https://tailwindcss.com/)
- [VeeValidate Guide](https://vee-validate.logaretm.com/)
- [Zod Documentation](https://zod.dev/)

---

**Happy coding! 🚀**
