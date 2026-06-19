import fs from 'fs'
import path from 'path'

const reactRoot = path.resolve('../invoice-hub-frontend')
const vueRoot = path.resolve('../invoice-hub-frontend-vue/src')

const mappings = [
  ['app/page.tsx', 'views/HomeView.vue'],
  ['app/(auth)/login/page.tsx', 'views/auth/LoginView.vue'],
  ['app/(auth)/register/page.tsx', 'views/auth/RegisterView.vue'],
  ['app/(auth)/forgot-password/page.tsx', 'views/auth/ForgotPasswordView.vue'],
  ['app/(authenticated)/dashboard/page.tsx', 'views/DashboardView.vue'],
  ['app/(authenticated)/invoices/page.tsx', 'views/InvoicesView.vue'],
  ['app/(authenticated)/invoices/create/page.tsx', 'views/InvoiceCreateView.vue'],
  ['app/(authenticated)/clients/page.tsx', 'views/ClientsView.vue'],
  ['app/(authenticated)/payments/page.tsx', 'views/PaymentsView.vue'],
  ['app/(authenticated)/reports/page.tsx', 'views/ReportsView.vue'],
  ['app/(authenticated)/settings/page.tsx', 'views/SettingsView.vue'],
  ['app/(authenticated)/settings/roles/page.tsx', 'views/SettingsRolesView.vue'],
  ['app/(authenticated)/settings/teams/page.tsx', 'views/SettingsTeamsView.vue'],
  ['app/(authenticated)/pay/page.tsx', 'views/PayView.vue'],
  ['components/settings/appearance-section.tsx', 'components/settings/AppearanceSection.vue'],
]

const scriptImports = new Set([
  'vue',
  'vue-router',
  'lucide-vue-next',
  '@/composables/useAppI18n',
  '@/composables/useTheme',
  '@/lib/utils',
  '@/lib/env',
  '@/lib/api-client',
  '@/lib/api/auth',
])

function portFile(rel) {
  const src = fs.readFileSync(path.join(reactRoot, rel), 'utf8')
  let body = src.replace(/^'use client'\s*\n?/, '')

  // script imports
  const imports = []
  const importLines = body.match(/^import .+$/gm) || []
  for (const line of importLines) {
    if (line.includes("from 'next/link'")) {
      imports.push("import { RouterLink } from 'vue-router'")
      continue
    }
    if (line.includes("from 'next/navigation'")) {
      imports.push("import { useRouter } from 'vue-router'")
      continue
    }
    if (line.includes('@/components/i18n-provider')) {
      imports.push("import { useAppI18n } from '@/composables/useAppI18n'")
      continue
    }
    if (line.includes('next-themes')) {
      imports.push("import { useTheme } from '@/composables/useTheme'")
      continue
    }
    if (line.includes('@/components/ui/button')) {
      imports.push("import Button from '@/components/ui/Button.vue'")
      continue
    }
    if (line.includes('@/components/ui/input')) {
      imports.push("import Input from '@/components/ui/Input.vue'")
      continue
    }
    if (line.includes('@/components/ui/card')) {
      imports.push(
        "import Card from '@/components/ui/Card.vue'",
        "import CardHeader from '@/components/ui/CardHeader.vue'",
        "import CardTitle from '@/components/ui/CardTitle.vue'",
        "import CardDescription from '@/components/ui/CardDescription.vue'",
        "import CardContent from '@/components/ui/CardContent.vue'",
      )
      continue
    }
    if (line.includes('@/components/ui/tabs')) {
      imports.push(
        "import Tabs from '@/components/ui/Tabs.vue'",
        "import TabsList from '@/components/ui/TabsList.vue'",
        "import TabsTrigger from '@/components/ui/TabsTrigger.vue'",
        "import TabsContent from '@/components/ui/TabsContent.vue'",
      )
      continue
    }
    if (line.includes('@/components/breadcrumb')) {
      imports.push("import Breadcrumb from '@/components/Breadcrumb.vue'")
      continue
    }
    if (line.includes('@/components/footer')) {
      imports.push("import AppFooter from '@/components/AppFooter.vue'")
      continue
    }
    if (line.includes('@/components/theme-toggle')) {
      imports.push("import ThemeToggle from '@/components/ThemeToggle.vue'")
      continue
    }
    if (line.includes('appearance-section')) {
      imports.push("import AppearanceSection from '@/components/settings/AppearanceSection.vue'")
      continue
    }
    if (line.includes('lucide-react')) {
      const m = line.match(/import \{([^}]+)\}/)
      if (m) imports.push(`import { ${m[1].trim()} } from 'lucide-vue-next'`)
      continue
    }
    if (line.includes("from 'react'") || line.includes('React.')) continue
    if (line.startsWith('import ')) imports.push(line)
  }

  body = body.replace(/^import .+$\n?/gm, '')

  body = body
    .replace(/export default function \w+\(\)/, '')
    .replace(/useI18n\(\)/g, 'useAppI18n()')
    .replace(/const \{ t(, ti)? \} = useAppI18n\(\)/, (m) => m)
    .replace(/const router = useRouter\(\)/, 'const router = useRouter()')
    .replace(/React\.FormEvent/g, 'Event')
    .replace(/React\.ChangeEvent<HTMLInputElement>/g, 'Event')
    .replace(/React\.ChangeEvent<HTMLInputElement \| HTMLSelectElement>/g, 'Event')
    .replace(/React\.useState/g, 'ref')
    .replace(/React\.useEffect/g, 'watch')
    .replace(/React\.useMemo/g, 'computed')
    .replace(/React\.useCallback/g, '')

  // extract return jsx
  const ret = body.match(/return \(([\s\S]*)\)\s*}\s*$/)
  if (!ret) throw new Error(`No return in ${rel}`)
  let template = ret[1]

  template = template
    .replace(/className=/g, 'class=')
    .replace(/htmlFor=/g, 'for=')
    .replace(/defaultValue=/g, ':default-value=')
    .replace(/defaultChecked=/g, ':default-checked=')
    .replace(/<Link\s+href=/g, '<RouterLink to=')
    .replace(/<\/Link>/g, '</RouterLink>')
    .replace(/style=\{\{([^}]+)\}\}/g, (_, inner) => {
      const style = inner.replace(/(\w+):\s*'([^']*)'/g, "$1: '$2'").replace(/,/g, '; ')
      return `:style="{ ${style} }"`
    })
    .replace(/\{t\(([^)]+)\)\}/g, '{{ t($1) }}')
    .replace(/\{ti\(([^)]+)\)\}/g, '{{ ti($1) }}')
    .replace(/onClick=\{([^}]+)\}/g, '@click="$1"')
    .replace(/onChange=\{([^}]+)\}/g, '@input="$1"')
    .replace(/onSubmit=\{([^}]+)\}/g, '@submit.prevent="$1"')
    .replace(/\{(\w+) \? \(/g, '<template v-if="$1">')
    .replace(/\) : \(/g, '</template><template v-else>')
    .replace(/\{(\w+\.map\([^)]+\) => \()/g, '') // skip complex maps - manual fix

  const uniqueImports = [...new Set(imports)]
  if (!uniqueImports.some((i) => i.includes('vue'))) uniqueImports.unshift("import { ref, computed } from 'vue'")

  const script = `<script setup lang="ts">\n${uniqueImports.join('\n')}\n\n${body.replace(/return \([\s\S]*\)\s*}\s*$/, '').trim()}\n</script>\n\n`

  return `${script}<template>${template}</template>\n`
}

for (const [from, to] of mappings) {
  try {
    const out = path.join(vueRoot, to)
    fs.mkdirSync(path.dirname(out), { recursive: true })
    const content = portFile(from)
    fs.writeFileSync(out, content)
    console.log('ported', to)
  } catch (e) {
    console.error('FAIL', from, e.message)
  }
}
