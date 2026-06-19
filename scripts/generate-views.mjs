import fs from 'fs'
import path from 'path'

const REACT = 'e:/OpenSourceProjects/Random-Projects/cSharpProjects/invoice-hub-frontend'
const VUE = 'e:/OpenSourceProjects/Random-Projects/cSharpProjects/invoice-hub-frontend-vue/src'

const maps = [
  ['app/page.tsx', 'views/HomeView.vue'],
  ['app/(auth)/register/page.tsx', 'views/auth/RegisterView.vue'],
  ['app/(auth)/forgot-password/page.tsx', 'views/auth/ForgotPasswordView.vue'],
  ['app/(authenticated)/invoices/page.tsx', 'views/InvoicesView.vue'],
  ['app/(authenticated)/invoices/create/page.tsx', 'views/InvoiceCreateView.vue'],
  ['app/(authenticated)/clients/page.tsx', 'views/ClientsView.vue'],
  ['app/(authenticated)/payments/page.tsx', 'views/PaymentsView.vue'],
  ['app/(authenticated)/reports/page.tsx', 'views/ReportsView.vue'],
  ['app/(authenticated)/settings/page.tsx', 'views/SettingsView.vue'],
  ['app/(authenticated)/settings/roles/page.tsx', 'views/SettingsRolesView.vue'],
  ['app/(authenticated)/settings/teams/page.tsx', 'views/SettingsTeamsView.vue'],
  ['app/(authenticated)/pay/page.tsx', 'views/PayView.vue'],
]

function convertTemplate(jsx) {
  return jsx
    .replace(/className=/g, 'class=')
    .replace(/htmlFor=/g, 'for=')
    .replace(/<Link\s+href=/g, '<RouterLink to=')
    .replace(/<\/Link>/g, '</RouterLink>')
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, '')
    .replace(/style=\{\{([^}]+)\}\}/g, (_, s) => {
      const style = s.replace(/(\w+):\s*([^,}]+)/g, (_, k, v) => `${k}: ${v.trim()}`).replace(/,/g, '; ')
      return `:style="{ ${style} }"`
    })
}

function convertScript(raw) {
  let s = raw
    .replace(/^'use client'\s*\n?/, '')
    .replace(/^import .+\n/gm, '')
    .replace(/export default function \w+\(\) \{/, '')
    .replace(/\}\s*$/, '')
    .replace(/useI18n\(\)/g, 'useAppI18n()')
    .replace(/React\.FormEvent/g, 'Event')
    .replace(/React\.ChangeEvent<[^>]+>/g, 'Event')
    .replace(/useState\(/g, 'ref(')
    .replace(/useRouter\(\)/g, 'useRouter()')
    .trim()

  const returnIdx = s.indexOf('return (')
  if (returnIdx === -1) throw new Error('no return')
  const logic = s.slice(0, returnIdx).trim()
  const template = s.slice(returnIdx + 'return ('.length, s.lastIndexOf(')')).trim()

  const imports = [
    "import { ref, computed, onMounted } from 'vue'",
    "import { RouterLink, useRouter } from 'vue-router'",
    "import { useAppI18n } from '@/composables/useAppI18n'",
    "import Button from '@/components/ui/Button.vue'",
    "import Input from '@/components/ui/Input.vue'",
    "import Card from '@/components/ui/Card.vue'",
    "import CardHeader from '@/components/ui/CardHeader.vue'",
    "import CardTitle from '@/components/ui/CardTitle.vue'",
    "import CardDescription from '@/components/ui/CardDescription.vue'",
    "import CardContent from '@/components/ui/CardContent.vue'",
    "import Breadcrumb from '@/components/Breadcrumb.vue'",
  ]

  if (raw.includes('lucide-react')) {
    const m = raw.match(/import \{([^}]+)\} from 'lucide-react'/)
    if (m) imports.push(`import { ${m[1]} } from 'lucide-vue-next'`)
  }
  if (raw.includes('appearance-section')) imports.push("import AppearanceSection from '@/components/settings/AppearanceSection.vue'")
  if (raw.includes('ui/tabs')) {
    imports.push(
      "import Tabs from '@/components/ui/Tabs.vue'",
      "import TabsList from '@/components/ui/TabsList.vue'",
      "import TabsTrigger from '@/components/ui/TabsTrigger.vue'",
      "import TabsContent from '@/components/ui/TabsContent.vue'",
    )
  }
  if (raw.includes('api/auth')) {
    imports.push("import { ApiError } from '@/lib/api-client'")
    imports.push("import { loginWithPassword, registerAccount } from '@/lib/api/auth'")
    imports.push("import { isBackendApiConfigured } from '@/lib/env'")
  }
  if (raw.includes('ThemeToggle')) imports.push("import ThemeToggle from '@/components/ThemeToggle.vue'")
  if (raw.includes("from '@/components/footer'")) imports.push("import AppFooter from '@/components/AppFooter.vue'")
  if (raw.includes('useTheme')) imports.push("import { useTheme } from '@/composables/useTheme'")

  return { imports: [...new Set(imports)], logic, template: convertTemplate(template) }
}

for (const [from, to] of maps) {
  const raw = fs.readFileSync(path.join(REACT, from), 'utf8')
  const { imports, logic, template } = convertScript(raw)
  const out = path.join(VUE, to)
  fs.mkdirSync(path.dirname(out), { recursive: true })
  const content = `<script setup lang="ts">\n${imports.join('\n')}\n\nconst { t, ti } = useAppI18n()\n${logic}\n</script>\n\n<template>\n${template}\n</template>\n`
  fs.writeFileSync(out, content)
  console.log('wrote', to)
}
