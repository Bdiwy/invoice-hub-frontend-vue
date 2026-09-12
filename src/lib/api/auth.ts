import { apiRequest } from '@/lib/api-client'
import { clearTokens, getRefreshToken, setTokens, setUserDetails } from '@/lib/auth-token'
import { API_ROUTES } from '@/lib/api/routes'

export type AuthResponse = {
  isSuccess: true
  accessToken?: string
  token?: string
  refreshToken?: string
  expiresIn?: number
  email?: unknown
  username?: unknown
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
  if (access) 
    {
      setTokens(access, data.refreshToken ?? undefined);
      setUserDetails({email: data.email, username: data.username})
    }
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
  return data
}

export async function logOut() {
  await apiRequest<AuthResponse>(API_ROUTES.auth.logout, {
    method: 'POST'
  })
  clearTokens();
}


export async function tryRefreshToken(): Promise<AuthResponse | null> {
  const currentRefreshToken = getRefreshToken()
  if (currentRefreshToken == null) {
    return null 
  }

  try {
    const data = await apiRequest<AuthResponse>(API_ROUTES.auth.refreshToken, {
      method: 'POST',
      body: JSON.stringify({ refreshToken: currentRefreshToken }) 
    })
    
    persistAuthResponse(data)
    return data
  } catch (error) {
    console.error("Token refresh operation failed:", error)
    return null
  }
}


export  async function fetchClients() {
  await apiRequest<AuthResponse>("/api/clients", {
    method: 'GET'
  })
}
