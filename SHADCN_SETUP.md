# shadcn-vue Setup Guide for GoBoard

## ✅ Setup Complete

Your Vue app is fully configured with **shadcn-vue**, a beautifully designed component library built with Radix Vue and TailwindCSS v4.

## 📦 Installed Components

You have **60+ shadcn-vue components** ready to use in `src/renderer/src/components/ui/`:

- **Layout**: Card, Separator, Aspect Ratio, Resizable, Sidebar
- **Forms**: Button, Input, Textarea, Checkbox, Radio Group, Switch, Select, Combobox, Form, Label, Auto Form
- **Data Display**: Table, Badge, Avatar, Progress, Skeleton, Empty
- **Navigation**: Breadcrumb, Tabs, Navigation Menu, Menubar, Pagination, Stepper
- **Overlays**: Dialog, Sheet, Drawer, Popover, Hover Card, Tooltip, Alert Dialog, Context Menu, Dropdown Menu
- **Feedback**: Alert, Toast/Sonner, Spinner
- **Advanced**: Accordion, Collapsible, Carousel, Command, Calendar, Range Calendar, Tags Input, Pin Input, Number Field, Scroll Area, Toggle, Toggle Group, Kbd

## 🎨 Theme System

### Current Configuration

- **TailwindCSS**: v4 with Vite plugin
- **Color Space**: OKLCH (modern, perceptually uniform)
- **Base Style**: New York
- **Dark Mode**: Class-based (`.dark`)

### Theme Customization

Edit `src/renderer/src/assets/base.css` to customize your design tokens:

```css
:root {
  --background: oklch(1 0 0);
  --foreground: oklch(0.145 0 0);
  --primary: oklch(0.205 0 0);
  /* ... more tokens */
}

.dark {
  --background: oklch(0.145 0 0);
  --foreground: oklch(0.985 0 0);
  /* ... dark mode tokens */
}
```

## 📝 Usage Examples

### Basic Components

```vue
<script setup lang="ts">
import Button from '@/components/ui/button/Button.vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Card from '@/components/ui/card/Card.vue'
</script>

<template>
  <Card class="p-6">
    <div class="space-y-4">
      <div class="space-y-2">
        <Label for="email">Email</Label>
        <Input id="email" type="email" placeholder="Enter your email" />
      </div>
      <Button>Submit</Button>
    </div>
  </Card>
</template>
```

### Button Variants

```vue
<template>
  <div class="flex gap-2">
    <Button variant="default">Default</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="destructive">Destructive</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="link">Link</Button>
  </div>
</template>
```

### Dialog Example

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
      <Button variant="outline">Open Dialog</Button>
    </DialogTrigger>
    <DialogContent class="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>Are you sure?</DialogTitle>
        <DialogDescription>
          This action cannot be undone.
        </DialogDescription>
      </DialogHeader>
      <DialogFooter>
        <Button variant="outline" @click="open = false">Cancel</Button>
        <Button variant="destructive">Continue</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
```

### Select Component

```vue
<script setup lang="ts">
import { ref } from 'vue'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const selected = ref('apple')
</script>

<template>
  <Select v-model="selected">
    <SelectTrigger class="w-[180px]">
      <SelectValue placeholder="Select a fruit" />
    </SelectTrigger>
    <SelectContent>
      <SelectGroup>
        <SelectLabel>Fruits</SelectLabel>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="orange">Orange</SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
</template>
```

### Form with Validation

```vue
<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import * as z from 'zod'
import Button from '@/components/ui/button/Button.vue'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const formSchema = toTypedSchema(z.object({
  username: z.string().min(2).max(50),
  email: z.string().email(),
}))

const form = useForm({
  validationSchema: formSchema,
})

const onSubmit = form.handleSubmit((values) => {
  console.log('Form submitted:', values)
})
</script>

<template>
  <form @submit="onSubmit" class="space-y-4">
    <FormField v-slot="{ componentField }" name="username">
      <FormItem>
        <FormLabel>Username</FormLabel>
        <FormControl>
          <Input type="text" placeholder="johndoe" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <FormField v-slot="{ componentField }" name="email">
      <FormItem>
        <FormLabel>Email</FormLabel>
        <FormControl>
          <Input type="email" placeholder="john@example.com" v-bind="componentField" />
        </FormControl>
        <FormMessage />
      </FormItem>
    </FormField>

    <Button type="submit">Submit</Button>
  </form>
</template>
```

### Toast Notifications

```vue
<script setup lang="ts">
import { toast } from 'vue-sonner'
import Button from '@/components/ui/button/Button.vue'

const showToast = () => {
  toast.success('Event has been created', {
    description: 'Your event has been successfully created.',
  })
}
</script>

<template>
  <Button @click="showToast">Show Toast</Button>
</template>
```

## 🔧 Utilities

### `cn()` Function

The `cn()` utility combines `clsx` and `tailwind-merge` for conditional className handling:

```ts
import { cn } from '@/lib/utils'

const buttonClass = cn(
  'px-4 py-2 rounded',
  isActive && 'bg-blue-500',
  isDisabled && 'opacity-50 cursor-not-allowed'
)
```

## 🎯 Path Aliases

Your project has the following path aliases configured:

- `@/` → `src/renderer/src/`
- `@components/` → `src/renderer/src/components/`
- `@lib/` → `src/renderer/src/lib/`
- `@composables/` → `src/renderer/src/composables/`

## 📚 Adding New Components

To add more shadcn-vue components:

```bash
# Install the shadcn-vue CLI (if not already installed)
npm install -g shadcn-vue

# Add a new component
npx shadcn-vue@latest add [component-name]

# Examples:
npx shadcn-vue@latest add data-table
npx shadcn-vue@latest add date-picker
```

## 🎨 Icons

The project uses **lucide-vue-next** for icons:

```vue
<script setup lang="ts">
import { Search, Settings, User, Bell } from 'lucide-vue-next'
</script>

<template>
  <div class="flex gap-2">
    <Search class="h-4 w-4" />
    <Settings class="h-4 w-4" />
    <User class="h-4 w-4" />
    <Bell class="h-4 w-4" />
  </div>
</template>
```

Browse all icons at: https://lucide.dev/icons/

## 🌙 Dark Mode

Dark mode is already configured and working. Toggle it using the theme switcher in your app.

The implementation uses class-based dark mode:
- Light mode: default
- Dark mode: `.dark` class on `<html>` element

## 📖 Resources

- **shadcn-vue**: https://www.shadcn-vue.com/
- **Radix Vue**: https://www.radix-vue.com/
- **TailwindCSS v4**: https://tailwindcss.com/
- **Lucide Icons**: https://lucide.dev/
- **VeeValidate**: https://vee-validate.logaretm.com/
- **Zod**: https://zod.dev/

## 🐛 Troubleshooting

### Component not found

Make sure you're importing from the correct path:
```ts
// ✅ Correct
import Button from '@/components/ui/button/Button.vue'

// ❌ Incorrect
import Button from '@/components/ui/button'
```

### Theme not applying

Ensure the `.dark` class is toggled on the `<html>` element (not `data-theme` attribute).

### TypeScript errors

Run type checking:
```bash
npm run typecheck
```

---

**Your shadcn-vue setup is complete and ready to use!** 🎉
