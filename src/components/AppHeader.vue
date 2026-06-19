<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Search, Bell, Settings, LogOut, Menu } from 'lucide-vue-next'
import ThemeToggle from '@/components/ThemeToggle.vue'
import { useAppI18n } from '@/composables/useAppI18n'
import { clearTokens } from '@/lib/auth-token'

defineEmits<{ sidebarToggle: [] }>()

const { t } = useAppI18n()
const router = useRouter()
const showUserMenu = ref(false)

function handleLogout() {
  clearTokens()
  showUserMenu.value = false
  router.push('/login')
}
</script>

<template>
  <header class="sticky top-0 z-40 bg-sidebar dark:bg-slate-900 border-b border-sidebar-border/30">
    <div class="flex h-16 items-center gap-4 px-4 sm:px-6">
      <button
        type="button"
        class="flex md:hidden items-center justify-center w-10 h-10 rounded hover:bg-sidebar-primary/20 text-sidebar-foreground"
        :aria-label="t('header.toggleSidebar')"
        @click="$emit('sidebarToggle')"
      >
        <Menu class="w-5 h-5" />
      </button>

      <RouterLink to="/" class="flex items-center gap-2 font-bold text-lg shrink-0">
        <svg class="w-6 h-6" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="headerLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color: #001f3f; stop-opacity: 1" />
              <stop offset="100%" style="stop-color: #003d5c; stop-opacity: 1" />
            </linearGradient>
          </defs>
          <path
            d="M 100 20 C 140 60 160 110 160 150 C 160 190 130 220 100 220 C 70 220 40 190 40 150 C 40 110 60 60 100 20 Z"
            fill="url(#headerLogoGrad)"
          />
          <text x="100" y="85" font-size="50" font-weight="bold" fill="#FF9500" text-anchor="middle" font-family="Arial">$</text>
        </svg>
        <span class="hidden sm:inline text-sidebar-foreground">{{ t('common.brand') }}</span>
      </RouterLink>

      <div
        class="flex-1 max-w-md hidden sm:flex items-center gap-2 rounded-full border border-sidebar-border bg-sidebar-primary/10 px-4 py-2 shadow-soft hover:shadow-md transition-shadow"
      >
        <Search class="w-4 h-4 text-sidebar-foreground/70 shrink-0" />
        <input
          type="text"
          :placeholder="t('header.searchPlaceholder')"
          class="flex-1 bg-transparent text-sm outline-none placeholder:text-sidebar-foreground/70 text-sidebar-foreground"
        />
      </div>

      <div class="flex items-center gap-3 ml-auto">
        <ThemeToggle trigger-class-name="text-sidebar-foreground hover:bg-sidebar-primary/20" />
        <button type="button" class="relative p-2 hover:bg-muted rounded-md transition-colors">
          <Bell class="w-5 h-5 text-foreground" />
          <span class="absolute top-1 right-1 w-2 h-2 bg-accent rounded-full" />
        </button>

        <div class="relative">
          <button
            type="button"
            class="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-muted transition-colors"
            @click="showUserMenu = !showUserMenu"
          >
            <div
              class="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white text-sm font-bold"
            >
              AB
            </div>
            <span class="hidden sm:inline text-sm text-foreground">{{ t('header.account') }}</span>
          </button>
          <div
            v-if="showUserMenu"
            class="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-border rounded-md shadow-lg"
          >
            <RouterLink
              to="/settings"
              class="flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted"
              @click="showUserMenu = false"
            >
              <Settings class="w-4 h-4" />
              {{ t('header.settings') }}
            </RouterLink>
            <button
              type="button"
              class="w-full flex items-center gap-2 px-4 py-2 text-sm text-foreground hover:bg-muted border-t border-border"
              @click="handleLogout"
            >
              <LogOut class="w-4 h-4" />
              {{ t('header.logout') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
