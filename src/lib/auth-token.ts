const ACCESS_KEY = 'invoice-hub-access-token'
const REFRESH_KEY = 'invoice-hub-refresh-token'

export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(ACCESS_KEY)
}

export function setTokens(access: string, refresh?: string): void {
  window.localStorage.setItem(ACCESS_KEY, access)
  if (refresh) window.localStorage.setItem(REFRESH_KEY, refresh)
}

export function clearTokens(): void {
  window.localStorage.removeItem(ACCESS_KEY)
  window.localStorage.removeItem(REFRESH_KEY)
}
export function getRefreshToken():string | null{
  if (typeof window === 'undefined') return null
  return window.localStorage.getItem(REFRESH_KEY) 
}