import { readonly, ref } from 'vue'


export interface Spinner {
  duration: number
}

const Spinner = ref<Spinner | null>(null)

export function showSpinner(
  duration = 10000,
) {
  Spinner.value = {
    duration,
  }
}

export function hideSpinner() {
  Spinner.value = null
}

export function useSpinner() {
  return readonly(Spinner)
}
