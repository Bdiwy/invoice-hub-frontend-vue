<script setup lang="ts">
import { ref , onMounted } from 'vue'
import { Search, Plus, MessageSquare, Edit, Trash2 } from 'lucide-vue-next'
import Breadcrumb from '@/components/Breadcrumb.vue'
import Button from '@/components/ui/Button.vue'
import Input from '@/components/ui/Input.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import { useAppI18n } from '@/composables/useAppI18n'
import { fetchClients } from '../lib/api/auth'

const { t } = useAppI18n()
const searchTerm = ref('')
const clients = [
  { id: 1, name: 'Acme Corporation', email: 'contact@acme.com', phone: '+1 (555) 123-4567', totalInvoices: 12, totalAmount: '$48,250.00', status: 'Active' as const },
  { id: 2, name: 'TechStart Inc', email: 'info@techstart.com', phone: '+1 (555) 234-5678', totalInvoices: 8, totalAmount: '$24,800.00', status: 'Active' as const },
  { id: 3, name: 'Global Solutions', email: 'hello@globalsolutions.com', phone: '+1 (555) 345-6789', totalInvoices: 15, totalAmount: '$62,400.00', status: 'Active' as const },
  { id: 4, name: 'Digital Ventures', email: 'sales@digitalventures.com', phone: '+1 (555) 456-7890', totalInvoices: 5, totalAmount: '$18,000.00', status: 'Inactive' as const },
]
const filtered = () => clients.filter((c) => c.name.toLowerCase().includes(searchTerm.value.toLowerCase()) || c.email.toLowerCase().includes(searchTerm.value.toLowerCase()))
function statusLabel(s: 'Active' | 'Inactive') { return s === 'Active' ? t('invoiceStatus.active') : t('invoiceStatus.inactive') }

onMounted(() => {
  fetchClients()
})

</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="[{ label: t('common.dashboard'), href: '/dashboard' }, { label: t('clients.breadcrumb'), active: true }]" />
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div><h1 class="text-3xl font-bold">{{ t('clients.title') }}</h1><p class="text-muted-foreground mt-1">{{ t('clients.subtitle') }}</p></div>
      <Button class="bg-primary w-full sm:w-auto"><Plus class="w-4 h-4 me-2" />{{ t('clients.add') }}</Button>
    </div>
    <div class="relative max-w-md">
      <Search class="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
      <Input v-model="searchTerm" :placeholder="t('clients.searchPlaceholder')" class="ps-10" />
    </div>
    <div v-if="filtered().length === 0" class="text-center py-12 text-muted-foreground">{{ t('clients.none') }}</div>
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card v-for="client in filtered()" :key="client.id" class="hover:shadow-md">
        <CardHeader class="pb-3">
          <div class="flex justify-between gap-2">
            <div class="min-w-0"><CardTitle class="text-lg">{{ client.name }}</CardTitle><CardDescription class="truncate">{{ client.email }}</CardDescription></div>
            <span :class="client.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'" class="px-2.5 py-1 rounded-full text-xs font-medium shrink-0">{{ statusLabel(client.status) }}</span>
          </div>
        </CardHeader>
        <CardContent class="space-y-4">
          <p class="text-sm"><span class="text-muted-foreground">{{ t('clients.phone') }}:</span> {{ client.phone }}</p>
          <div class="grid grid-cols-2 gap-4">
            <div><p class="text-2xl font-bold">{{ client.totalInvoices }}</p><p class="text-xs text-muted-foreground">{{ t('clients.totalInvoicesLabel') }}</p></div>
            <div><p class="text-lg font-bold">{{ client.totalAmount }}</p><p class="text-xs text-muted-foreground">{{ t('clients.totalAmountLabel') }}</p></div>
          </div>
          <div class="flex gap-2 pt-4">
            <Button variant="outline" size="sm" class="flex-1"><MessageSquare class="w-4 h-4 me-2" />{{ t('clients.contact') }}</Button>
            <Button variant="ghost" size="icon"><Edit class="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon"><Trash2 class="w-4 h-4 text-destructive/60" /></Button>
          </div>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
