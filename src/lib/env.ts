export function getPublicApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_URL?.trim()
  if (!raw) return ''
  return raw.replace(/\/+$/, '')
}

export function isBackendApiConfigured(): boolean {
  return getPublicApiBaseUrl().length > 0
}
