import { apiRequest } from '@/lib/api-client'
import { clearTokens, setTokens } from '@/lib/auth-token'
import { API_ROUTES } from '@/lib/api/routes'

export type AuthResponse = {
  accessToken?: string
  token?: string
  refreshToken?: string
  expiresIn?: number
  user?: unknown
}

export type LoginBody = {
  email: string
  password: string
}

export type RegisterBody = {
  Username: string
  PhoneNumber: string
  Email: string
  password: string
}

function persistAuthResponse(data: AuthResponse): void {
  const access = data.accessToken ?? data.token
  if (access) setTokens(access, data.refreshToken ?? undefined)
}

export async function loginWithPassword(body: LoginBody): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>(API_ROUTES.auth.login, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  persistAuthResponse(data)
  return data
}

export async function registerAccount(body: RegisterBody): Promise<AuthResponse> {
  const data = await apiRequest<AuthResponse>(API_ROUTES.auth.register, {
    method: 'POST',
    body: JSON.stringify(body),
  })
  persistAuthResponse(data)
  return data
}

export async function logOut() {
  await apiRequest<AuthResponse>(API_ROUTES.auth.logout, {
    method: 'POST'
  })
  clearTokens();
}