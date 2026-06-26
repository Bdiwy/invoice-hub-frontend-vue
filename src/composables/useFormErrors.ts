import { computed, ref } from 'vue'
import { ApiError, normalizeError } from '@/lib/api-client'

export function useFormErrors() {
  const errors = ref<Record<string, string[]>>({})
  const firstValidationError = ref('')
  const summary = ref('') 
  const hasHeaderMessage = computed(() => !!summary.value)

  function clear() {
    errors.value = {}
    firstValidationError.value = ''
    summary.value = ''
  }

  function set(err: unknown) {

    clear()

    const result=normalizeError(err)
        
    summary.value=result.message ?? ""

    errors.value=result.errors ?? {}

  }

  function get(field: string): string {
    return errors.value[field]?.[0] ?? ''
  }

  function has(field: string): boolean {
    return !!errors.value[field]?.length
  }

  const any = computed(() => Object.keys(errors.value).length > 0)

  return {
    errors,
    firstValidationError,
    summary,
    hasHeaderMessage,
    any,
    clear,
    set,
    get,
    has,
  }
}

function firstError(err: ApiError): string | null {
  if (!err.errors)
    return null

  for (const list of Object.values(err.errors)) {
    if (list.length)
      return list[0]
  }

  return null
}