<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { ArrowUpRight, ArrowDownLeft, TrendingUp, Users } from 'lucide-vue-next'
import Breadcrumb from '@/components/Breadcrumb.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import { useAppI18n } from '@/composables/useAppI18n'
import { onMounted } from 'vue'
import { fetchClients } from '@/lib/api/auth'

const { t } = useAppI18n()

const overviewCards = [
  { titleKey: 'dashboard.cardRevenue' as const, value: '$48,250.00', change: '+12.5%', icon: ArrowUpRight, color: 'text-emerald-600' },
  { titleKey: 'dashboard.cardOutstanding' as const, value: '$12,450.00', change: '-3.2%', icon: ArrowDownLeft, color: 'text-blue-600' },
  { titleKey: 'dashboard.cardSent' as const, value: '1,243', change: '+8.1%', icon: TrendingUp, color: 'text-purple-600' },
  { titleKey: 'dashboard.cardClients' as const, value: '128', change: '+2.4%', icon: Users, color: 'text-orange-600' },
]

const recentInvoices = [
  { id: 'INV-2024-001', client: 'Acme Corporation', amount: '$4,250.00', status: 'Paid', date: 'Mar 28, 2024' },
  { id: 'INV-2024-002', client: 'TechStart Inc', amount: '$2,800.00', status: 'Pending', date: 'Mar 27, 2024' },
  { id: 'INV-2024-003', client: 'Global Solutions', amount: '$5,120.00', status: 'Draft', date: 'Mar 26, 2024' },
  { id: 'INV-2024-004', client: 'Digital Ventures', amount: '$3,600.00', status: 'Paid', date: 'Mar 25, 2024' },
]

function getStatusColor(status: string) {
  switch (status) {
    case 'Paid':
      return 'bg-emerald-100 text-emerald-800'
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'Draft':
      return 'bg-slate-100 text-slate-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function invoiceStatusLabel(status: string) {
  return t(`invoiceStatus.${status.toLowerCase() as 'paid' | 'pending' | 'draft'}`)
}

onMounted(() => {
  fetchClients()
})
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb
      :items="[
        { label: t('dashboard.breadcrumbHome'), href: '/dashboard' },
        { label: t('dashboard.title'), active: true },
      ]"
    />
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-3xl font-bold text-foreground">{{ t('dashboard.title') }}</h1>
        <p class="text-muted-foreground mt-1">{{ t('dashboard.subtitle') }}</p>
      </div>
      <RouterLink to="/invoices/create">
        <Button class="bg-primary hover:bg-primary/90 w-full sm:w-auto">{{ t('dashboard.createInvoice') }}</Button>
      </RouterLink>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card v-for="card in overviewCards" :key="card.titleKey" class="bg-card border-border hover:shadow-md transition-shadow">
        <CardHeader class="pb-3">
          <div class="flex items-start justify-between gap-2">
            <CardTitle class="text-sm font-medium text-muted-foreground leading-snug">{{ t(card.titleKey) }}</CardTitle>
            <component :is="card.icon" :class="`w-5 h-5 shrink-0 ${card.color}`" />
          </div>
        </CardHeader>
        <CardContent>
          <div class="space-y-1">
            <p class="text-2xl font-bold text-foreground">{{ card.value }}</p>
            <p :class="`text-sm font-medium ${card.change.startsWith('+') ? 'text-emerald-600' : 'text-red-600'}`">{{ card.change }}</p>
          </div>
        </CardContent>
      </Card>
    </div>
    <Card class="bg-card border-border">
      <CardHeader>
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{{ t('dashboard.recentTitle') }}</CardTitle>
            <CardDescription>{{ t('dashboard.recentDesc') }}</CardDescription>
          </div>
          <RouterLink to="/invoices">
            <Button variant="outline" class="border-border hover:bg-muted w-full sm:w-auto">{{ t('common.viewAll') }}</Button>
          </RouterLink>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px]">
            <thead>
              <tr class="border-b border-border">
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.invoice') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.client') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.amount') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.status') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.date') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="invoice in recentInvoices" :key="invoice.id" class="border-b border-border hover:bg-muted/50 transition-colors">
                <td class="py-3 px-4 font-mono text-sm text-foreground">{{ invoice.id }}</td>
                <td class="py-3 px-4 text-sm text-foreground">{{ invoice.client }}</td>
                <td class="py-3 px-4 text-sm font-semibold text-foreground">{{ invoice.amount }}</td>
                <td class="py-3 px-4">
                  <span :class="`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`">
                    {{ invoiceStatusLabel(invoice.status) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-muted-foreground">{{ invoice.date }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
