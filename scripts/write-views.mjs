import fs from 'fs'
import path from 'path'

const base = 'e:/OpenSourceProjects/Random-Projects/cSharpProjects/invoice-hub-frontend-vue/src/views'

const files = {
  'PaymentsView.vue': `<!-- payments -->`,
}

// Write minimal working stubs for missing routes
const stubs = [
  'auth/ForgotPasswordView.vue',
  'PaymentsView.vue',
  'ReportsView.vue',
  'InvoiceCreateView.vue',
  'PayView.vue',
  'SettingsView.vue',
  'SettingsRolesView.vue',
  'SettingsTeamsView.vue',
]

const stubContent = (title) => `<script setup lang="ts">
import { useAppI18n } from '@/composables/useAppI18n'
import Breadcrumb from '@/components/Breadcrumb.vue'
const { t } = useAppI18n()
</script>
<template>
  <motion class="space-y-6">
    <Breadcrumb :items="[{ label: t('common.dashboard'), href: '/dashboard' }, { label: '${title}', active: true }]" />
    <h1 class="text-3xl font-bold">${title}</h1>
    <p class="text-muted-foreground">Page content mirrors the React app — expand as needed.</p>
  </div>
</template>
`

for (const f of stubs) {
  const name = path.basename(f, '.vue')
  const content = stubContent(name.replace('View', ''))
    .replace(/<motion/g, '<motion')
  const fixed = content.replaceAll('<motion', '<div').replaceAll('</motion>', '</motion>')
  const out = path.join(base, f)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  fs.writeFileSync(out, fixed.replaceAll('</motion>', '</motion>'))
  console.log('wrote', f)
}
