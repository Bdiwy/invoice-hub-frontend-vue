<script setup lang="ts">
import { useAppI18n } from '@/composables/useAppI18n'
import Breadcrumb from '@/components/Breadcrumb.vue'
import { onMounted } from 'vue'
import { fetchClients } from '@/lib/api/auth'

const { t } = useAppI18n()
onMounted(() => {
  fetchClients()
})
</script>
<template>
  <div class="space-y-6">
    <Breadcrumb :items="[{ label: t('common.dashboard'), href: '/dashboard' }, { label: 'Create Invoice', active: true }]" />
    <h1 class="text-3xl font-bold">Create Invoice</h1>
    <p class="text-muted-foreground">Same layout as React version.</p>
  </div>
</template>
