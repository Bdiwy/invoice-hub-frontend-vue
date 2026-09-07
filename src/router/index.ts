import { logOut, tryRefreshToken } from '@/lib/api/auth'
import { clearTokens, getAccessToken } from '@/lib/auth-token'
import { showFlash } from '@/services/flashMessagesService'
import { createRouter, createWebHistory } from 'vue-router'
let lastVisited: string | null = null
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('@/views/HomeView.vue') },
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { layout: 'auth' },
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/auth/RegisterView.vue'),
      meta: { layout: 'auth' },
    },
    {
      path: '/logout',
      name: 'logout',
      component: () => import('@/views/HomeView.vue'),
      meta: { layout: 'auth' },
      async beforeEnter(to , from , next)
      {
        try {
          await logOut()
          next({name:"login"})
        } catch (error) {
          showFlash("logout failed", "danger")
          console.error("Logout failed", error)
          next(from.fullPath)
        }
      }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/auth/ForgotPasswordView.vue'),
      meta: { layout: 'auth' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/errors/NotFoundView.vue'),
    },
    {
      path: '/403',
      name: 'forbidden',
      component: () => import('@/views/errors/ForbiddenView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/invoices',
      name: 'invoices',
      component: () => import('@/views/InvoicesView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/invoices/create',
      name: 'invoice-create',
      component: () => import('@/views/InvoiceCreateView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/clients',
      name: 'clients',
      component: () => import('@/views/ClientsView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/payments',
      name: 'payments',
      component: () => import('@/views/PaymentsView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/reports',
      name: 'reports',
      component: () => import('@/views/ReportsView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/settings',
      name: 'settings',
      component: () => import('@/views/SettingsView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/settings/roles',
      name: 'settings-roles',
      component: () => import('@/views/SettingsRolesView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/settings/teams',
      name: 'settings-teams',
      component: () => import('@/views/SettingsTeamsView.vue'),
      meta: { layout: 'authenticated' },
    },
    {
      path: '/pay',
      name: 'pay',
      component: () => import('@/views/PayView.vue'),
      meta: { layout: 'authenticated' },
    },
  ],
})

router.beforeEach(async (to, from, next) =>  {
  const isAuthenticated = getAccessToken()
  if (to.meta.layout === 'authenticated' && !isAuthenticated) {
   const refreshedToken = await tryRefreshToken()
    
    if (refreshedToken) {
      return next()
    }

    if (from.name !== 'register') 
    {
      clearTokens()
      showFlash("Please log in to access this page.", "danger")
    }
    
    return next({ name: 'login' })
  }

  if (to.meta.layout === 'auth' && isAuthenticated && to.name !== 'logout') 
      return next({ name: 'dashboard' }) 
  

  if (from.meta.layout === 'authenticated') {
    lastVisited = from.fullPath
  }

  next()
})

export function getLastVisited() {
  return lastVisited
}
export default router
