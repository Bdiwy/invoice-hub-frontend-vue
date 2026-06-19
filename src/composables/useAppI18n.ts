import { useI18n as useVueI18n } from 'vue-i18n'
import { getNestedString } from '@/lib/i18n/utils'
import { setAppLocale } from '@/i18n'
import type { Locale } from '@/lib/i18n/utils'
import en from '@/messages/en.json'

export function useAppI18n() {
  const { locale, t: vueT } = useVueI18n()

  const t = (key: string) => {
    const fromVue = vueT(key)
    if (fromVue !== key) return fromVue as string
    const fallback = getNestedString(en, key)
    return fallback ?? key
  }

  const ti = (key: string, vars: Record<string, string | number>) => {
    let s = t(key)
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(String(v))
    }
    return s
  }

  const setLocale = (next: Locale) => {
    setAppLocale(next)
  }

  return {
    locale,
    setLocale,
    t,
    ti,
  }
}
