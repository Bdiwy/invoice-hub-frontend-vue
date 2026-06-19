<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'
import { User, Mail, Lock, Eye, EyeOff, Building2 } from 'lucide-vue-next'
import { useAppI18n } from '@/composables/useAppI18n'
import { ApiError } from '@/lib/api-client'
import { registerAccount } from '@/lib/api/auth'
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
const showConfirmPassword = ref(false)
const loading = ref(false)
const submitError = ref<string | null>(null)
const formData = ref({ fullName: '', companyName: '', email: '', password: '', confirmPassword: '' })
const errors = ref<Record<string, string>>({})

function validateForm() {
  const next: Record<string, string> = {}
  if (!formData.value.fullName.trim()) next.fullName = t('register.errName')
  if (!formData.value.companyName.trim()) next.companyName = t('register.errCompany')
  if (!formData.value.email.includes('@')) next.email = t('register.errEmail')
  if (formData.value.password.length < 8) next.password = t('register.errPass')
  if (formData.value.password !== formData.value.confirmPassword) next.confirmPassword = t('register.errMatch')
  errors.value = next
  return Object.keys(next).length === 0
}

async function handleSubmit() {
  if (!validateForm()) return
  submitError.value = null
  loading.value = true
  try {
    if (isBackendApiConfigured()) {
      await registerAccount({
        fullName: formData.value.fullName.trim(),
        companyName: formData.value.companyName.trim(),
        email: formData.value.email.trim(),
        password: formData.value.password,
      })
    } else {
      await new Promise((r) => setTimeout(r, 1000))
    }
    router.push('/dashboard')
  } catch (err) {
    submitError.value = err instanceof ApiError ? (err.status === 0 ? t('register.networkError') : err.message || t('register.apiError')) : t('register.networkError')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-md">
    <Card class="border-border shadow-lg">
      <CardHeader class="space-y-2 text-center">
        <CardTitle class="text-2xl font-bold">{{ t('register.joinTitle') }}</CardTitle>
        <CardDescription>{{ t('register.joinDesc') }}</CardDescription>
      </CardHeader>
      <CardContent>
        <form class="space-y-4" @submit.prevent="handleSubmit">
          <p v-if="submitError" class="text-sm text-destructive">{{ submitError }}</p>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.fullName') }}</label>
            <Input v-model="formData.fullName" class="border-border bg-input" />
            <p v-if="errors.fullName" class="text-xs text-destructive">{{ errors.fullName }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.company') }}</label>
            <Input v-model="formData.companyName" class="border-border bg-input" />
            <p v-if="errors.companyName" class="text-xs text-destructive">{{ errors.companyName }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.email') }}</label>
            <Input v-model="formData.email" type="email" class="border-border bg-input" />
            <p v-if="errors.email" class="text-xs text-destructive">{{ errors.email }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.password') }}</label>
            <Input v-model="formData.password" :type="showPassword ? 'text' : 'password'" class="border-border bg-input" />
            <p v-if="errors.password" class="text-xs text-destructive">{{ errors.password }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.confirmPassword') }}</label>
            <Input v-model="formData.confirmPassword" :type="showConfirmPassword ? 'text' : 'password'" class="border-border bg-input" />
            <p v-if="errors.confirmPassword" class="text-xs text-destructive">{{ errors.confirmPassword }}</p>
          </div>
          <Button type="submit" :disabled="loading" class="w-full bg-primary">{{ loading ? t('register.creating') : t('register.create') }}</Button>
        </form>
        <p class="mt-6 text-center text-sm">
          {{ t('register.hasAccount') }} <RouterLink to="/login" class="font-semibold text-secondary">{{ t('register.signIn') }}</RouterLink>
        </p>
      </CardContent>
    </Card>
  </div>
</template>
