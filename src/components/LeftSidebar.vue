<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { ChevronLeft, LayoutGrid, Bookmark, Clock, Star, ChevronDown } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import { useAppI18n } from '@/composables/useAppI18n'

const { open } = defineProps<{ open: boolean }>()
defineEmits<{ toggle: [] }>()

const { t } = useAppI18n()
const expandedSection = ref<string | null>('pages')
const pagesOpen = ref(true)

const modules = [
  { labelKey: 'common.dashboard', href: '/dashboard' },
  { labelKey: 'common.invoices', href: '/invoices' },
  { labelKey: 'common.clients', href: '/clients' },
  { labelKey: 'common.payments', href: '/payments' },
  { labelKey: 'common.reports', href: '/reports' },
  { labelKey: 'common.settings', href: '/settings' },
]

const sections = [
  {
    id: 'recent',
    labelKey: 'sidebar.recent' as const,
    icon: Clock,
    items: [
      { label: 'Invoice #1024', href: '#' },
      { label: 'Invoice #1023', href: '#' },
      { label: 'Invoice #1022', href: '#' },
    ],
  },
  {
    id: 'favorites',
    labelKey: 'sidebar.favorites' as const,
    icon: Star,
    items: [
      { label: 'Standard Template', href: '#' },
      { label: 'Premium Template', href: '#' },
    ],
  },
  {
    id: 'saved',
    labelKey: 'sidebar.savedDrafts' as const,
    icon: Bookmark,
    items: [
      { label: 'Draft #5', href: '#' },
      { label: 'Draft #4', href: '#' },
    ],
  },
]
</script>

<template>
  <aside
    :class="
      cn(
        'hidden md:flex h-full bg-sidebar border-e border-sidebar-border transition-all duration-300 flex-col shrink-0',
        open ? 'w-64' : 'w-20',
      )
    "
  >
    <div class="flex items-center justify-between px-4 py-3 border-b border-sidebar-border">
      <span v-if="open" class="text-sm font-semibold text-sidebar-foreground">{{ t('sidebar.quickAccess') }}</span>
      <button
        type="button"
        class="p-1.5 hover:bg-sidebar-primary/20 rounded-md transition-colors ms-auto"
        :aria-label="t('sidebar.toggleLeft')"
        @click="$emit('toggle')"
      >
        <ChevronLeft :class="cn('w-4 h-4 transition-transform text-sidebar-foreground', !open && 'rotate-180')" />
      </button>
    </div>

    <div class="flex-1 overflow-y-auto">
      <nav v-if="open" class="px-2 py-4 space-y-3">
        <div>
          <button
            type="button"
            class="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-sidebar-primary/20 transition-colors text-sm font-semibold text-sidebar-foreground"
            @click="pagesOpen = !pagesOpen"
          >
            <LayoutGrid class="w-4 h-4" />
            <span class="flex-1 text-start">{{ t('sidebar.pages') }}</span>
            <ChevronDown :class="cn('w-3 h-3 transition-transform shrink-0', pagesOpen && 'rotate-180')" />
          </button>
          <div v-if="pagesOpen" class="ms-2 mt-1 space-y-1 border-s border-sidebar-border ps-2">
            <RouterLink
              v-for="(module, idx) in modules"
              :key="idx"
              :to="module.href"
              class="block px-3 py-1.5 text-xs rounded text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-primary/20 transition-colors"
            >
              {{ t(module.labelKey) }}
            </RouterLink>
          </div>
        </div>

        <div class="my-2 border-t border-sidebar-border/30" />

        <div v-for="section in sections" :key="section.id">
          <button
            type="button"
            class="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-sidebar-primary/20 transition-colors text-sm font-medium text-sidebar-foreground"
            @click="expandedSection = expandedSection === section.id ? null : section.id"
          >
            <component :is="section.icon" class="w-4 h-4 shrink-0" />
            <span class="flex-1 text-start">{{ t(section.labelKey) }}</span>
            <ChevronLeft
              :class="
                cn(
                  'w-3 h-3 transition-transform shrink-0 rtl:rotate-180',
                  expandedSection === section.id && '-rotate-90 rtl:rotate-90',
                )
              "
            />
          </button>
          <div v-if="expandedSection === section.id" class="ms-2 mt-1 space-y-1 border-s border-sidebar-border ps-2">
            <RouterLink
              v-for="(item, idx) in section.items"
              :key="idx"
              :to="item.href"
              class="block px-3 py-1.5 text-xs rounded text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-primary/20 transition-colors"
            >
              {{ item.label }}
            </RouterLink>
          </div>
        </div>
      </nav>
      <div v-else class="flex flex-col items-center gap-2 py-4">
        <button
          v-for="section in sections"
          :key="section.id"
          type="button"
          class="p-2 rounded-md hover:bg-sidebar-primary/20 transition-colors text-sidebar-foreground/70 hover:text-sidebar-foreground"
          :title="t(section.labelKey)"
        >
          <component :is="section.icon" class="w-5 h-5" />
        </button>
      </div>
    </div>
  </aside>
</template>
