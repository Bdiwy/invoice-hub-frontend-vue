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
const formData = ref({ Username: '', PhoneNumber: '', Email: '', password: '', confirmPassword: '' })
const errors = ref<Record<string, string>>({})

function validateForm() {
  const next: Record<string, string> = {}
  if (!formData.value.Username.trim()) next.Username = t('register.errName')
  if (!formData.value.PhoneNumber.trim()) next.PhoneNumber = t('register.errCompany')
  if (!formData.value.Email.includes('@')) next.Email = t('register.errEmail')
  if (formData.value.password.length < 8) next.password = t('register.errPass')
  if (formData.value.password !== formData.value.confirmPassword) next.confirmPassword = t('register.errMatch')
  errors.value = next
  return Object.keys(next).length === 0
}

async function handleSubmit() {
  if (!validateForm()) return
  submitError.value = null
  errors.value = {} // تصفير الأخطاء المحلية قبل الإرسال
  loading.value = true
  
  try {
    if (isBackendApiConfigured()) {
      await registerAccount({
        Username: formData.value.Username.trim(),
        PhoneNumber: formData.value.PhoneNumber.trim(),
        Email: formData.value.Email.trim(),
        password: formData.value.password,
      })
    } else {
      await new Promise((r) => setTimeout(r, 1000))
    }
    router.push('/dashboard')
  } catch (err) {
  if (err instanceof ApiError) {
    let backendErrors: any = null;

    try {
      // 1. لو الـ body مبعوث كنص String، هنعمله JSON.parse فوراً
      if (typeof err.body === 'string') {
        const parsedBody = JSON.parse(err.body);
        backendErrors = parsedBody.errors || parsedBody.Errors;
      } else if (err.body && typeof err.body === 'object') {
        // 2. لو هو Object جاهز
        const anyBody = err.body as any;
        backendErrors = anyBody.errors || anyBody.Errors;
      } else {
        // 3. كحل احتياطي لو السيرفر رامي الخصائص على الكائن مباشرة
        const anyErr = err as any;
        backendErrors = anyErr.errors || anyErr.Errors;
      }
    } catch (e) {
      console.error("Failed to parse error body", e);
    }

    // هنا نتحقق لو نجحنا في الوصول للـ backendErrors
    if (err.status === 400 && backendErrors) {
      const nextErrors: Record<string, string> = {}
      
      Object.keys(backendErrors).forEach((key) => {
        if (backendErrors[key] && backendErrors[key].length > 0) {
          const errorMessage = backendErrors[key][0]
          const lowerKey = key.toLowerCase()
          
          if (lowerKey === 'username' || lowerKey === 'fullname') {
            nextErrors['Username'] = errorMessage
          } else if (lowerKey === 'phonenumber' || lowerKey === 'company' || lowerKey === 'companyname') {
            nextErrors['PhoneNumber'] = errorMessage
          } else if (lowerKey === 'email' || lowerKey === 'emailaddress') {
            nextErrors['Email'] = errorMessage
          } else if (lowerKey === 'password') {
            nextErrors['password'] = errorMessage
          } else {
            nextErrors[key] = errorMessage
          }
        }
      })
      
      // تحديث الـ reactive variable
      errors.value = nextErrors
    } else {
      submitError.value = err.status === 0 ? t('register.networkError') : err.message || t('register.apiError')
    }
  } else {
    submitError.value = t('register.networkError')
  }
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
            <Input v-model="formData.Username" class="border-border bg-input" />
            <p v-if="errors.Username" class="text-xs text-destructive">{{ errors.Username }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.company') }}</label>
            <Input v-model="formData.PhoneNumber" class="border-border bg-input" />
            <p v-if="errors.PhoneNumber" class="text-xs text-destructive">{{ errors.PhoneNumber }}</p>
          </div>
          <div class="space-y-2">
            <label class="text-sm font-medium">{{ t('register.email') }}</label>
            <Input v-model="formData.Email" type="email" class="border-border bg-input" />
            <p v-if="errors.Email" class="text-xs text-destructive">{{ errors.Email }}</p>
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
