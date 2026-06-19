<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { Mail, Lock, Eye, EyeOff } from 'lucide-vue-next'
import { useAppI18n } from '@/composables/useAppI18n'
import { ApiError } from '@/lib/api-client'
import { loginWithPassword } from '@/lib/api/auth'
import { isBackendApiConfigured } from '@/lib/env'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'

const { t } = useAppI18n()
const router = useRouter()
const showPassword = ref(false)
const loading = ref(false)
const submitError = ref<string | null>(null)
const formData = ref({ email: '', password: '' })

async function handleSubmit() {
  submitError.value = null
  loading.value = true
  try {
    if (isBackendApiConfigured()) {
      await loginWithPassword({ email: formData.value.email.trim(), password: formData.value.password })
    } else {
      await new Promise((r) => setTimeout(r, 1000))
    }
    router.push('/dashboard')
  } catch (err) {
    if (err instanceof ApiError) {
      submitError.value = err.status === 0 ? t('login.networkError') : err.message || t('login.apiError')
    } else {
      submitError.value = t('login.networkError')
    }
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <Card class="border-border shadow-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-900 dark:to-slate-800">
      <CardHeader class="space-y-2 text-center bg-gradient-to-r from-[#004b96] to-[#003d5c] text-white rounded-t-lg">
        <div class="flex justify-center mb-4">
          <svg class="w-12 h-12" viewBox="0 0 200 240" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="loginLogoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style="stop-color: #ffffff; stop-opacity: 1" />
                <stop offset="100%" style="stop-color: #e0e7ff; stop-opacity: 1" />
              </linearGradient>
            </defs>
            <path d="M 100 20 C 140 60 160 110 160 150 C 160 190 130 220 100 220 C 70 220 40 190 40 150 C 40 110 60 60 100 20 Z" fill="url(#loginLogoGrad)" />
            <text x="100" y="85" font-size="50" font-weight="bold" fill="#FF9500" text-anchor="middle" font-family="Arial">$</text>
          </svg>
        </div>
        <CardTitle class="text-2xl font-bold text-white">{{ t('common.brand') }}</CardTitle>
        <CardDescription class="text-blue-100">{{ t('login.subtitle') }}</CardDescription>
      </CardHeader>
      <CardContent>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <p v-if="submitError" class="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">{{ submitError }}</p>
          <div class="space-y-2">
            <label for="email" class="text-sm font-medium text-foreground">{{ t('login.email') }}</label>
            <div class="relative">
              <Mail class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input id="email" v-model="formData.email" type="email" placeholder="you@example.com" required class="pl-10 border-border bg-input" />
            </div>
          </div>
          <div class="space-y-2">
            <label for="password" class="text-sm font-medium text-foreground">{{ t('login.password') }}</label>
            <div class="relative">
              <Lock class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input id="password" v-model="formData.password" :type="showPassword ? 'text' : 'password'" placeholder="••••••••" required class="pl-10 pr-10 border-border bg-input" />
              <button type="button" class="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" @click="showPassword = !showPassword">
                <EyeOff v-if="showPassword" class="w-5 h-5" />
                <Eye v-else class="w-5 h-5" />
              </button>
            </div>
          </div>
          <div class="flex items-center justify-between text-sm">
            <label class="flex items-center gap-2 text-foreground">
              <input type="checkbox" class="w-4 h-4 rounded border-border" />
              {{ t('login.remember') }}
            </label>
            <RouterLink to="/forgot-password" class="text-secondary hover:text-primary">{{ t('login.forgot') }}</RouterLink>
          </div>
          <Button type="submit" :disabled="loading" class="w-full bg-gradient-to-r from-[#004b96] to-[#003d5c] hover:from-[#003d5c] hover:to-[#002a42] text-white font-semibold h-10">
            {{ loading ? t('login.signingIn') : t('login.signIn') }}
          </Button>
          <div v-if="!isBackendApiConfigured()" class="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-md border border-blue-200 dark:border-blue-800">
            <p class="text-xs font-semibold text-[#004b96] mb-2">{{ t('login.demoTitle') }}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300">{{ t('login.demoEmail') }}</p>
            <p class="text-xs text-slate-600 dark:text-slate-300">{{ t('login.demoPass') }}</p>
          </div>
        </form>
        <p class="mt-6 text-center text-sm text-muted-foreground">
          {{ t('login.noAccount') }}
          <RouterLink to="/register" class="text-[#004b96] hover:text-[#003d5c] font-semibold">{{ t('login.signUp') }}</RouterLink>
        </p>
      </CardContent>
    </Card>
  </div>
</template>
