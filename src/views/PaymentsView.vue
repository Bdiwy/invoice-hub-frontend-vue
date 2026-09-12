<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Search, ArrowUpRight, ArrowDownLeft } from 'lucide-vue-next'
import Breadcrumb from '@/components/Breadcrumb.vue'
import Input from '@/components/ui/Input.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import { useAppI18n } from '@/composables/useAppI18n'
import { fetchClients } from '@/lib/api/auth'

const { t, ti } = useAppI18n()
const searchTerm = ref('')
const paymentStats = [
  { titleKey: 'payments.received', value: '$125,450.00', change: '+15.2%', icon: ArrowDownLeft, color: 'text-emerald-600' },
  { titleKey: 'payments.thisMonth', value: '$28,500.00', change: '+5.8%', icon: ArrowUpRight, color: 'text-blue-600' },
  { titleKey: 'payments.pending', value: '$12,450.00', change: '-2.1%', icon: ArrowDownLeft, color: 'text-orange-600' },
]
const payments = [
  { id: 'PAY-001', invoice: 'INV-2024-001', client: 'Acme Corporation', amount: '$4,250.00', method: 'Credit Card', date: 'Mar 28, 2024', time: '14:32 UTC', status: 'Completed' },
  { id: 'PAY-002', invoice: 'INV-2024-004', client: 'Digital Ventures', amount: '$3,600.00', method: 'Bank Transfer', date: 'Mar 25, 2024', time: '09:15 UTC', status: 'Completed' },
  { id: 'PAY-003', invoice: 'INV-2024-005', client: 'Innovation Labs', amount: '$7,890.00', method: 'ACH', date: 'Mar 22, 2024', time: '08:00 UTC', status: 'Pending' },
]
const filtered = () => payments.filter((p) => [p.id, p.client, p.invoice].some((x) => x.toLowerCase().includes(searchTerm.value.toLowerCase())))
function getStatusColor(status: string) {
  if (status === 'Completed') return 'bg-emerald-100 text-emerald-800'
  if (status === 'Pending') return 'bg-yellow-100 text-yellow-800'
  return 'bg-red-100 text-red-800'
}
function paymentStatusLabel(status: string) {
  return t(`invoiceStatus.${status.toLowerCase() as 'completed' | 'pending' | 'failed'}`)
}
onMounted(() => {
  fetchClients()
})
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="[{ label: t('common.dashboard'), href: '/dashboard' }, { label: t('payments.breadcrumb'), active: true }]" />
    <div><h1 class="text-3xl font-bold">{{ t('payments.title') }}</h1><p class="text-muted-foreground mt-1">{{ t('payments.subtitle') }}</p></div>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card v-for="stat in paymentStats" :key="stat.titleKey">
        <CardHeader class="pb-3"><div class="flex justify-between"><CardTitle class="text-sm text-muted-foreground">{{ t(stat.titleKey) }}</CardTitle><component :is="stat.icon" :class="stat.color" class="w-5 h-5" /></div></CardHeader>
        <CardContent><p class="text-2xl font-bold">{{ stat.value }}</p><p :class="stat.change.startsWith('+') ? 'text-emerald-600' : 'text-red-600'" class="text-sm">{{ stat.change }}</p></CardContent>
      </Card>
    </div>
    <div class="relative max-w-md"><Search class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" /><Input v-model="searchTerm" :placeholder="t('payments.searchPlaceholder')" class="ps-10" /></div>
    <Card>
      <CardHeader><CardTitle>{{ t('payments.historyTitle') }}</CardTitle><CardDescription>{{ ti('payments.found', { count: filtered().length }) }}</CardDescription></CardHeader>
      <CardContent>
        <table class="w-full min-w-[800px] text-sm">
          <thead><tr class="border-b"><th v-for="h in ['payments.paymentId','common.invoice','common.client','common.amount','payments.method','payments.dateTime','common.status']" :key="h" class="text-start py-3 px-4 text-muted-foreground">{{ t(h) }}</th></tr></thead>
          <tbody>
            <tr v-for="p in filtered()" :key="p.id" class="border-b hover:bg-muted/50">
              <td class="py-3 px-4 font-mono">{{ p.id }}</td><td class="py-3 px-4 font-mono">{{ p.invoice }}</td><td class="py-3 px-4">{{ p.client }}</td><td class="py-3 px-4 font-semibold">{{ p.amount }}</td><td class="py-3 px-4">{{ p.method }}</td>
              <td class="py-3 px-4 text-muted-foreground"><div>{{ p.date }}<br /><span class="text-xs">{{ p.time }}</span></div></td>
              <td class="py-3 px-4"><span :class="`px-2.5 py-1 rounded-full text-xs ${getStatusColor(p.status)}`">{{ paymentStatusLabel(p.status) }}</span></td>
            </tr>
          </tbody>
        </table>
      </CardContent>
    </Card>
  </div>
</template>
