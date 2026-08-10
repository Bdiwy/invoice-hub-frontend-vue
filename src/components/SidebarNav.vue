<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import {
  LayoutDashboard,
  FileText,
  Users,
  CreditCard,
  BarChart3,
  Settings,
  ChevronRight,
  X,
} from 'lucide-vue-next'
import { cn } from '@/lib/utils'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()

const route = useRoute()

const navigationItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Invoices', href: '/invoices', icon: FileText },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Payments', href: '/payments', icon: CreditCard },
  { label: 'Reports', href: '/reports', icon: BarChart3 },
  { label: 'Settings', href: '/settings', icon: Settings },
]

function isActive(href: string) {
  if (href === '/dashboard') return route.path.startsWith('/dashboard')
  if (href === '/invoices') return route.path.startsWith('/invoices')
  return route.path === href
}
</script>

<template>
  <div v-if="open" class="fixed inset-0 bg-black/50 z-30 md:hidden" @click="$emit('close')" />
  <aside
    :class="
      cn(
        'fixed md:static left-0 top-0 h-screen md:h-auto w-64 bg-primary text-primary-foreground z-40 transition-all duration-300 flex flex-col',
        open ? 'translate-x-0' : '-translate-x-full md:translate-x-0',
      )
    "
  >
    <button
      type="button"
      class="md:hidden absolute top-4 right-4 p-2 hover:bg-secondary/20 rounded-md"
      aria-label="Close sidebar"
      @click="$emit('close')"
    >
      <X class="w-5 h-5" />
    </button>
    <div class="px-4 py-4 border-b border-sidebar-border">
      <h2 class="text-lg font-bold">InvoiceHub</h2>
      <p class="text-xs text-primary-foreground/70 mt-1">Dashboard</p>
    </div>
    <nav class="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
      <RouterLink
        v-for="item in navigationItems"
        :key="item.href"
        :to="item.href"
        :class="
          cn(
            'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
            isActive(item.href) ? 'bg-secondary text-secondary-foreground' : 'text-primary-foreground hover:bg-secondary/10',
          )
        "
      >
        <component :is="item.icon" class="w-5 h-5 shrink-0" />
        <span class="flex-1">{{ item.label }}</span>
        <ChevronRight v-if="isActive(item.href)" class="w-4 h-4" />
      </RouterLink>
    </nav>
    <div class="px-4 py-4 border-t border-sidebar-border">
      <div class="flex items-center gap-2 p-2 rounded-md bg-secondary/10">
        <div class="w-8 h-8 rounded bg-accent flex items-center justify-center text-primary text-xs font-bold">A</div>
        <div class="flex-1">
          <p class="text-xs font-medium">Admin User</p>
          <p class="text-xs text-primary-foreground/70">admin@invoicehub.com</p>
        </div>
      </div>
    </div>
  </aside>
</template>
