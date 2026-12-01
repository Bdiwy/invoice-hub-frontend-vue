<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Users, UsersRound, ShieldCheck, Activity } from 'lucide-vue-next'
import Breadcrumb from '@/components/Breadcrumb.vue'
import Button from '@/components/ui/Button.vue'
import Card from '@/components/ui/Card.vue'
import CardHeader from '@/components/ui/CardHeader.vue'
import CardTitle from '@/components/ui/CardTitle.vue'
import CardDescription from '@/components/ui/CardDescription.vue'
import CardContent from '@/components/ui/CardContent.vue'
import { useAppI18n } from '@/composables/useAppI18n'

const { t } = useAppI18n()

// Placeholder data until the dashboard endpoints exist in the API.
const overviewCards = [
  { titleKey: 'dashboard.cardUsers' as const, value: '128', change: '+4.2%', icon: Users, color: 'text-blue-600' },
  { titleKey: 'dashboard.cardTeams' as const, value: '12', change: '+1', icon: UsersRound, color: 'text-emerald-600' },
  { titleKey: 'dashboard.cardRoles' as const, value: '6', change: '+0', icon: ShieldCheck, color: 'text-purple-600' },
  { titleKey: 'dashboard.cardSessions' as const, value: '37', change: '-2.1%', icon: Activity, color: 'text-orange-600' },
]

type UserStatus = 'active' | 'invited' | 'inactive'

const recentUsers: { name: string; email: string; role: string; status: UserStatus; date: string }[] = [
  { name: 'Ahmed Ali', email: 'ahmed@example.com', role: 'Admin', status: 'active', date: 'Nov 28, 2026' },
  { name: 'Sara Hassan', email: 'sara@example.com', role: 'Manager', status: 'active', date: 'Nov 27, 2026' },
  { name: 'Omar Youssef', email: 'omar@example.com', role: 'User', status: 'invited', date: 'Nov 26, 2026' },
  { name: 'Mona Adel', email: 'mona@example.com', role: 'User', status: 'inactive', date: 'Nov 25, 2026' },
]

function getStatusColor(status: UserStatus) {
  switch (status) {
    case 'active':
      return 'bg-emerald-100 text-emerald-800'
    case 'invited':
      return 'bg-yellow-100 text-yellow-800'
    default:
      return 'bg-slate-100 text-slate-800'
  }
}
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
      <RouterLink to="/settings/teams">
        <Button class="bg-primary hover:bg-primary/90 w-full sm:w-auto">{{ t('dashboard.manageTeams') }}</Button>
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
          <RouterLink to="/settings/teams">
            <Button variant="outline" class="border-border hover:bg-muted w-full sm:w-auto">{{ t('common.viewAll') }}</Button>
          </RouterLink>
        </div>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full min-w-[640px]">
            <thead>
              <tr class="border-b border-border">
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.name') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.email') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.role') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.status') }}</th>
                <th class="text-start py-3 px-4 font-medium text-sm text-muted-foreground">{{ t('common.date') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in recentUsers" :key="user.email" class="border-b border-border hover:bg-muted/50 transition-colors">
                <td class="py-3 px-4 text-sm font-medium text-foreground">{{ user.name }}</td>
                <td class="py-3 px-4 text-sm text-foreground">{{ user.email }}</td>
                <td class="py-3 px-4 text-sm text-foreground">{{ user.role }}</td>
                <td class="py-3 px-4">
                  <span :class="`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(user.status)}`">
                    {{ t(`userStatus.${user.status}`) }}
                  </span>
                </td>
                <td class="py-3 px-4 text-sm text-muted-foreground">{{ user.date }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
