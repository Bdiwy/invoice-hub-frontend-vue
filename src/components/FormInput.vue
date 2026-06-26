<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Eye, EyeOff } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import Input from './ui/Input.vue'

interface Props {
  modelValue: string
  name: string
  icon?: any
  type?: string
  placeholder?: string
  error?: string
  required?: boolean
  class?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'text',
  placeholder: '',
  required: false,
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const { t } = useI18n()

const showPassword = ref(false)

const inputType = computed(() => {
  if (props.type !== 'password')
    return props.type

  return showPassword.value ? 'text' : 'password'
})

const model = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})
</script>

<template>
  <div class="space-y-2">

    <label
      :for="name"
      class="text-sm font-medium"
    >
      {{ t(`login.${name.toLowerCase()}`) }}
    </label>

    <div class="relative">

      <component
        :is="icon"
        v-if="icon"
        class="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground"
      />

      <Input
        :id="name"
        v-model="model"
        :type="inputType"
        :placeholder="placeholder"
        :required="required"
        :error="error"
        :class="cn(
          icon && 'pl-10',
          props.type === 'password' && 'pr-10',
          props.class
        )"
      />

      <button
        v-if="props.type === 'password'"
        type="button"
        class="absolute right-3 top-1/2 -translate-y-1/2"
        @click="showPassword = !showPassword"
      >
        <EyeOff
          v-if="showPassword"
          class="h-5 w-5 text-muted-foreground"
        />

        <Eye
          v-else
          class="h-5 w-5 text-muted-foreground"
        />
      </button>

    </div>

  </div>
</template>