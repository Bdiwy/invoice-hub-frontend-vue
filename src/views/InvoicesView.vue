<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Search, Download, Plus, Eye, Edit, Trash2 } from 'lucide-vue-next'
import Breadcrumb from '@/components/Breadcrumb.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import { useAppI18n } from '@/composables/useAppI18n'
import { fetchClients } from '@/lib/api/auth'

const { t, ti } = useAppI18n()
const FILTER_STATUSES = ['All', 'Draft', 'Pending', 'Paid', 'Overdue'] as const
const searchTerm = ref('')
const filterStatus = ref<(typeof FILTER_STATUSES)[number]>('All')
onMounted(() => {
  fetchClients()
})
const invoices = [
  { id: 'INV-2024-001', client: 'Acme Corporation', amount: '$4,250.00', status: 'Paid', date: 'Mar 28, 2024', dueDate: 'Apr 28, 2024' },
  { id: 'INV-2024-002', client: 'TechStart Inc', amount: '$2,800.00', status: 'Pending', date: 'Mar 27, 2024', dueDate: 'Apr 27, 2024' },
  { id: 'INV-2024-003', client: 'Global Solutions', amount: '$5,120.00', status: 'Draft', date: 'Mar 26, 2024', dueDate: 'Apr 26, 2024' },
  { id: 'INV-2024-004', client: 'Digital Ventures', amount: '$3,600.00', status: 'Paid', date: 'Mar 25, 2024', dueDate: 'Apr 25, 2024' },
  { id: 'INV-2024-005', client: 'Innovation Labs', amount: '$7,890.00', status: 'Pending', date: 'Mar 24, 2024', dueDate: 'Apr 24, 2024' },
  { id: 'INV-2024-006', client: 'Future Tech', amount: '$2,450.00', status: 'Overdue', date: 'Mar 1, 2024', dueDate: 'Apr 1, 2024' },
]

const filteredInvoices = () =>
  invoices.filter((invoice) => {
    const matchesSearch =
      invoice.id.toLowerCase().includes(searchTerm.value.toLowerCase()) ||
      invoice.client.toLowerCase().includes(searchTerm.value.toLowerCase())
    const matchesStatus = filterStatus.value === 'All' || invoice.status === filterStatus.value
    return matchesSearch && matchesStatus
  })

function getStatusColor(status: string) {
  switch (status) {
    case 'Paid':
      return 'bg-emerald-100 text-emerald-800'
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800'
    case 'Draft':
      return 'bg-slate-100 text-slate-800'
    case 'Overdue':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function filterLabel(status: (typeof FILTER_STATUSES)[number]) {
  return status === 'All' ? t('invoiceStatus.all') : t(`invoiceStatus.${status.toLowerCase()}`)
}

function rowStatus(status: string) {
  return t(`invoiceStatus.${status.toLowerCase() as 'paid' | 'pending' | 'draft' | 'overdue'}`)
}
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="[{ label: t('common.dashboard'), href: '/dashboard' }, { label: t('invoices.breadcrumb'), active: true }]" />
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-3xl font-bold text-foreground">{{ t('invoices.title') }}</h1>
        <p class="text-muted-foreground mt-1">{{ t('invoices.subtitle') }}</p>
      </div>
      <RouterLink to="/invoices/create">
        <Button class="bg-primary hover:bg-primary/90 w-full sm:w-auto"><Plus class="w-4 h-4 me-2" />{{ t('invoices.new') }}</Button>
      </RouterLink>
    </div>
    <Card class="bg-card border-border">
      <CardHeader class="pb-4"><CardTitle class="text-base">{{ t('common.filters') }}</CardTitle></CardHeader>
      <CardContent class="space-y-4">
        <div class="relative">
          <Search class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input v-model="searchTerm" :placeholder="t('invoices.searchPlaceholder')" class="ps-10 bg-background border-border" />
        </div>
        <div class="flex gap-2 flex-wrap">
          <Button
            v-for="status in FILTER_STATUSES"
            :key="status"
            :variant="filterStatus === status ? 'default' : 'outline'"
            size="sm"
            :class="filterStatus === status ? 'bg-primary' : 'border-border'"
            @click="filterStatus = status"
          >
            {{ filterLabel(status) }}
          </Button>
        </div>
      </CardContent>
    </Card>
    <Card class="bg-card border-border">
      <CardHeader>
        <CardTitle>{{ t('invoices.allTitle') }}</CardTitle>
        <CardDescription>{{ ti('invoices.found', { count: filteredInvoices().length }) }}</CardDescription>
      </CardHeader>
      <CardContent>
        <div v-if="filteredInvoices().length === 0" class="py-12 text-center"><p class="text-muted-foreground">{{ t('invoices.none') }}</p></div>
        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[720px]">
            <thead>
              <tr class="border-b border-border">
                <th v-for="h in ['common.invoice', 'common.client', 'common.amount', 'common.status', 'common.issueDate', 'common.dueDate', 'common.actions']" :key="h" class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t(h) }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="invoice in filteredInvoices()" :key="invoice.id" class="border-b border-border hover:bg-muted/50 transition-colors">
                <td class="py-3 px-4 font-mono text-sm text-foreground">{{ invoice.id }}</td>
                <td class="py-3 px-4 text-sm text-foreground">{{ invoice.client }}</td>
                <td class="py-3 px-4 text-sm font-semibold text-foreground">{{ invoice.amount }}</td>
                <td class="py-3 px-4">
                  <span :class="`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`">{{ rowStatus(invoice.status) }}</span>
                </td>
                <td class="py-3 px-4 text-sm text-muted-foreground">{{ invoice.date }}</td>
                <td class="py-3 px-4 text-sm text-muted-foreground">{{ invoice.dueDate }}</td>
                <td class="py-3 px-4">
                  <div class="flex items-center gap-1">
                    <Button variant="ghost" size="icon" class="h-8 w-8 hover:bg-muted"><Eye class="w-4 h-4 text-foreground/60" /></Button>
                    <Button variant="ghost" size="icon" class="h-8 w-8 hover:bg-muted"><Edit class="w-4 h-4 text-foreground/60" /></Button>
                    <Button variant="ghost" size="icon" class="h-8 w-8 hover:bg-muted"><Download class="w-4 h-4 text-foreground/60" /></Button>
                    <Button variant="ghost" size="icon" class="h-8 w-8 hover:bg-muted"><Trash2 class="w-4 h-4 text-destructive/60" /></Button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
